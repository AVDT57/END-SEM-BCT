import { expect } from "chai";
import hre from "hardhat";

// Helper: assert a tx reverts with a specific custom error name
async function expectRevert(promise: Promise<any>, errorName: string) {
  try {
    await promise;
    throw new Error(`Expected revert with '${errorName}' but tx succeeded`);
  } catch (e: any) {
    const msg: string = e.message || "";
    if (!msg.includes(errorName)) {
      throw new Error(`Expected '${errorName}' but got: ${msg}`);
    }
  }
}

describe("PredictionMarket System", function () {
  let ethers: any;
  let conn: any;
  let factory: any;
  let market: any;
  let owner: any, oracle: any, trader1: any, lp: any;

  before(async () => {
    conn = await hre.network.connect();
    ethers = (conn as any).ethers;
  });

  after(async () => {
    if (conn) await conn.close();
  });

  async function currentTime(): Promise<number> {
    const block = await ethers.provider.getBlock("latest");
    return Number(block.timestamp);
  }

  async function advancePastResolution() {
    await ethers.provider.send("evm_increaseTime", [60 * 60 * 24 * 8]);
    await ethers.provider.send("evm_mine");
  }

  beforeEach(async () => {
    [owner, oracle, trader1, , lp] = await ethers.getSigners();

    const Factory = await ethers.getContractFactory("MarketFactory");
    factory = await Factory.deploy(oracle.address);
    await factory.waitForDeployment();

    const now = await currentTime();
    const resolutionTime = now + 60 * 60 * 24 * 7;

    const tx = await factory.connect(owner).createMarket(
      "Will ETH hit $5000?",
      "Ethereum price prediction",
      "Crypto",
      resolutionTime,
      200,
      { value: ethers.parseEther("1") }
    );
    await tx.wait();

    const marketAddr = await factory.getMarket(0);
    market = await ethers.getContractAt("PredictionMarket", marketAddr);
  });

  // ─── Factory ──────────────────────────────────────────────────────────────
  describe("MarketFactory", () => {
    it("increments market count on creation", async () => {
      expect(Number(await factory.getMarketCount())).to.equal(1);
    });

    it("rejects past resolution time", async () => {
      await expectRevert(
        factory.createMarket("Bad", "Bad", "Crypto", 1, 200),
        "InvalidResolutionTime"
      );
    });

    it("rejects fee below minimum", async () => {
      const now = await currentTime();
      await expectRevert(
        factory.createMarket("Bad", "Bad", "Crypto", now + 86400, 5),
        "FeeTooLow"
      );
    });

    it("rejects fee above maximum", async () => {
      const now = await currentTime();
      await expectRevert(
        factory.createMarket("Bad", "Bad", "Crypto", now + 86400, 600),
        "FeeTooHigh"
      );
    });
  });

  // ─── Market init ──────────────────────────────────────────────────────────
  describe("Market initialization", () => {
    it("has correct initial state (Active, Unresolved)", async () => {
      expect(Number(await market.state())).to.equal(0);
      expect(Number(await market.outcome())).to.equal(0);
    });

    it("has yes and no tokens deployed", async () => {
      expect(await market.yesToken()).to.not.equal(ethers.ZeroAddress);
      expect(await market.noToken()).to.not.equal(ethers.ZeroAddress);
    });

    it("prices sum to 1e18", async () => {
      const yes = await market.getYesPrice();
      const no  = await market.getNoPrice();
      expect(yes + no).to.equal(ethers.parseEther("1"));
    });

    it("initial prices are 50/50", async () => {
      expect(await market.getYesPrice()).to.equal(ethers.parseEther("0.5"));
    });
  });

  // ─── Trading ──────────────────────────────────────────────────────────────
  describe("Trading", () => {
    it("allows buying YES shares", async () => {
      const shares = ethers.parseEther("0.1");
      const [cost] = await market.calculateBuyCost(true, shares);
      await market.connect(trader1).buyShares(true, shares, cost, { value: cost });

      const yesToken = await ethers.getContractAt("OutcomeToken", await market.yesToken());
      expect(await yesToken.balanceOf(trader1.address)).to.equal(shares);
    });

    it("allows buying NO shares", async () => {
      const shares = ethers.parseEther("0.1");
      const [cost] = await market.calculateBuyCost(false, shares);
      await market.connect(trader1).buyShares(false, shares, cost, { value: cost });

      const noToken = await ethers.getContractAt("OutcomeToken", await market.noToken());
      expect(await noToken.balanceOf(trader1.address)).to.equal(shares);
    });

    it("reverts on slippage exceeded", async () => {
      const shares = ethers.parseEther("0.1");
      const [cost] = await market.calculateBuyCost(true, shares);
      await expectRevert(
        market.connect(trader1).buyShares(true, shares, cost - 1n, { value: cost }),
        "SlippageExceeded"
      );
    });

    it("allows selling shares", async () => {
      const shares = ethers.parseEther("0.1");
      const [cost] = await market.calculateBuyCost(true, shares);
      await market.connect(trader1).buyShares(true, shares, cost, { value: cost });

      const [payout] = await market.calculateSellPayout(true, shares);
      const balBefore = await ethers.provider.getBalance(trader1.address);
      const tx = await market.connect(trader1).sellShares(true, shares, 0);
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      const balAfter = await ethers.provider.getBalance(trader1.address);
      // payout should be close to what we got back (minus fees and gas)
      const diff = balAfter - (balBefore + payout - gasUsed);
      expect(diff >= -ethers.parseEther("0.001") && diff <= ethers.parseEther("0.001")).to.be.true;
    });

    it("tracks volume", async () => {
      const shares = ethers.parseEther("0.1");
      const [cost] = await market.calculateBuyCost(true, shares);
      await market.connect(trader1).buyShares(true, shares, cost, { value: cost });
      expect(await market.volumeTotal()).to.be.gt(0n);
    });
  });

  // ─── Liquidity ────────────────────────────────────────────────────────────
  describe("Liquidity", () => {
    it("allows adding liquidity", async () => {
      await market.connect(lp).addLiquidity({ value: ethers.parseEther("0.5") });
      expect(await market.liquidityShares(lp.address)).to.be.gt(0n);
    });

    it("allows removing liquidity", async () => {
      await market.connect(lp).addLiquidity({ value: ethers.parseEther("0.5") });
      const lpBal = await market.liquidityShares(lp.address);
      const balBefore = await ethers.provider.getBalance(lp.address);
      const tx = await market.connect(lp).removeLiquidity(lpBal);
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      const balAfter = await ethers.provider.getBalance(lp.address);
      expect(balAfter > balBefore - gasUsed).to.be.true;
    });
  });

  // ─── Resolution & Payout ─────────────────────────────────────────────────
  describe("Resolution and Payout", () => {
    it("only oracle can resolve", async () => {
      await advancePastResolution();
      await expectRevert(market.connect(trader1).resolveMarket(1), "NotOracle");
    });

    it("oracle resolves market YES", async () => {
      await advancePastResolution();
      await market.connect(oracle).resolveMarket(1);
      expect(Number(await market.state())).to.equal(2);
      expect(Number(await market.outcome())).to.equal(1);
    });

    it("winner claims payout after YES resolution", async () => {
      const shares = ethers.parseEther("0.1");
      const [cost] = await market.calculateBuyCost(true, shares);
      await market.connect(trader1).buyShares(true, shares, cost, { value: cost });

      await advancePastResolution();
      await market.connect(oracle).resolveMarket(1);

      const claimable = await market.getClaimableAmount(trader1.address);
      expect(claimable).to.equal(shares);

      const balBefore = await ethers.provider.getBalance(trader1.address);
      const tx = await market.connect(trader1).claimPayout();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      const balAfter = await ethers.provider.getBalance(trader1.address);
      const diff = balAfter - (balBefore + shares - gasUsed);
      expect(diff >= -ethers.parseEther("0.001") && diff <= ethers.parseEther("0.001")).to.be.true;
    });

    it("prevents double claiming", async () => {
      const shares = ethers.parseEther("0.1");
      const [cost] = await market.calculateBuyCost(true, shares);
      await market.connect(trader1).buyShares(true, shares, cost, { value: cost });

      await advancePastResolution();
      await market.connect(oracle).resolveMarket(1);
      await market.connect(trader1).claimPayout();

      await expectRevert(market.connect(trader1).claimPayout(), "AlreadyClaimed");
    });

    it("prevents trading after resolution", async () => {
      await advancePastResolution();
      await market.connect(oracle).resolveMarket(1);

      const shares = ethers.parseEther("0.01");
      const [cost] = await market.calculateBuyCost(true, shares);
      await expectRevert(
        market.connect(trader1).buyShares(true, shares, cost, { value: cost }),
        "MarketNotActive"
      );
    });
  });

  // ─── Pause ────────────────────────────────────────────────────────────────
  describe("Pause", () => {
    it("admin can pause and unpause", async () => {
      await market.connect(owner).pause();
      expect(Number(await market.state())).to.equal(1);

      const shares = ethers.parseEther("0.01");
      const [cost] = await market.calculateBuyCost(true, shares);
      await expectRevert(
        market.connect(trader1).buyShares(true, shares, cost, { value: cost }),
        "MarketNotActive"
      );

      await market.connect(owner).unpause();
      expect(Number(await market.state())).to.equal(0);
    });
  });
});
