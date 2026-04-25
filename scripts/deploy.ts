import hre from "hardhat";

const MARKETS = [
  // ── Crypto ────────────────────────────────────────────────────────────────
  {
    title: "Will Bitcoin reach $100,000 by end of 2026?",
    description: "BTC price to hit 6 figures this year",
    category: "Crypto", days: 260, fee: 200, liquidity: "0.12",
  },
  {
    title: "Will Ethereum reach $5,000 in 2026?",
    description: "ETH price prediction for 2026",
    category: "Crypto", days: 240, fee: 150, liquidity: "0.10",
  },
  {
    title: "Will Solana flip Ethereum by market cap in 2026?",
    description: "SOL overtaking ETH in total market cap",
    category: "Crypto", days: 300, fee: 200, liquidity: "0.08",
  },
  {
    title: "Will a spot Ethereum ETF reach $10B AUM by 2026?",
    description: "Institutional adoption of ETH ETFs",
    category: "Crypto", days: 200, fee: 150, liquidity: "0.07",
  },
  {
    title: "Will Dogecoin reach $1 in 2026?",
    description: "DOGE price milestone prediction",
    category: "Crypto", days: 280, fee: 200, liquidity: "0.06",
  },

  // ── Technology ────────────────────────────────────────────────────────────
  {
    title: "Will GPT-5 be released before July 2026?",
    description: "OpenAI's next major model launch timeline",
    category: "Technology", days: 90, fee: 200, liquidity: "0.09",
  },
  {
    title: "Will AI pass the AGI benchmark by 2026?",
    description: "Artificial General Intelligence milestone",
    category: "Technology", days: 280, fee: 200, liquidity: "0.11",
  },
  {
    title: "Will Apple release an AR headset in 2026?",
    description: "Apple Vision Pro successor or new AR device",
    category: "Technology", days: 250, fee: 150, liquidity: "0.08",
  },
  {
    title: "Will Tesla Full Self-Driving reach Level 4 by 2026?",
    description: "FSD autonomy level certification",
    category: "Technology", days: 300, fee: 200, liquidity: "0.07",
  },
  {
    title: "Will quantum computing reach 10,000 qubits by 2026?",
    description: "Quantum computing hardware milestone",
    category: "Technology", days: 300, fee: 150, liquidity: "0.06",
  },
  {
    title: "Will ChatGPT reach 1 billion users by end of 2026?",
    description: "OpenAI ChatGPT user milestone",
    category: "Technology", days: 260, fee: 200, liquidity: "0.09",
  },

  // ── Sports ────────────────────────────────────────────────────────────────
  {
    title: "Will Manchester City win the Premier League 2025/26?",
    description: "EPL title prediction for current season",
    category: "Sports", days: 60, fee: 200, liquidity: "0.10",
  },
  {
    title: "Will Real Madrid win the UEFA Champions League 2026?",
    description: "UCL winner prediction",
    category: "Sports", days: 45, fee: 200, liquidity: "0.09",
  },
  {
    title: "Will the USA win the 2026 FIFA World Cup?",
    description: "USA hosting and winning the World Cup",
    category: "Sports", days: 70, fee: 200, liquidity: "0.11",
  },
  {
    title: "Will LeBron James retire before the 2026-27 NBA season?",
    description: "LeBron retirement prediction",
    category: "Sports", days: 200, fee: 150, liquidity: "0.07",
  },
  {
    title: "Will India win the 2026 ICC T20 World Cup?",
    description: "Cricket T20 World Cup winner",
    category: "Sports", days: 120, fee: 200, liquidity: "0.08",
  },

  // ── Politics ──────────────────────────────────────────────────────────────
  {
    title: "Will the US Federal Reserve cut rates 3+ times in 2026?",
    description: "Fed monetary policy prediction",
    category: "Politics", days: 260, fee: 150, liquidity: "0.08",
  },
  {
    title: "Will US inflation drop below 2% by end of 2026?",
    description: "CPI inflation target prediction",
    category: "Politics", days: 260, fee: 150, liquidity: "0.07",
  },
  {
    title: "Will the EU introduce a digital euro by 2026?",
    description: "European Central Bank CBDC launch",
    category: "Politics", days: 300, fee: 200, liquidity: "0.06",
  },
  {
    title: "Will US unemployment drop below 3.5% in 2026?",
    description: "US labor market prediction",
    category: "Politics", days: 260, fee: 150, liquidity: "0.07",
  },

  // ── Entertainment ─────────────────────────────────────────────────────────
  {
    title: "Will Taylor Swift win Grammy Album of the Year 2026?",
    description: "2026 Grammy Awards prediction",
    category: "Entertainment", days: 50, fee: 200, liquidity: "0.08",
  },
  {
    title: "Will GTA VI gross $2 billion in its first week?",
    description: "GTA VI launch sales prediction",
    category: "Entertainment", days: 180, fee: 200, liquidity: "0.10",
  },
  {
    title: "Will Avengers: Secret Wars break the all-time box office record?",
    description: "MCU box office prediction",
    category: "Entertainment", days: 300, fee: 200, liquidity: "0.09",
  },
  {
    title: "Will Netflix reach 400 million subscribers by 2026?",
    description: "Netflix subscriber milestone",
    category: "Entertainment", days: 260, fee: 150, liquidity: "0.07",
  },

  // ── Science ───────────────────────────────────────────────────────────────
  {
    title: "Will SpaceX land humans on Mars before 2030?",
    description: "First crewed Mars mission timeline",
    category: "Science", days: 300, fee: 200, liquidity: "0.08",
  },
  {
    title: "Will a CRISPR-based cure for sickle cell disease get FDA approval in 2026?",
    description: "Gene therapy regulatory approval",
    category: "Science", days: 200, fee: 150, liquidity: "0.07",
  },
  {
    title: "Will nuclear fusion produce net energy commercially by 2027?",
    description: "Commercial fusion energy milestone",
    category: "Science", days: 300, fee: 200, liquidity: "0.06",
  },
  {
    title: "Will NASA's Artemis program land on the Moon in 2026?",
    description: "Artemis crewed lunar landing",
    category: "Science", days: 280, fee: 200, liquidity: "0.08",
  },
];

async function main() {
  const conn = await hre.network.connect();
  const ethers = (conn as any).ethers;

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const Factory = await ethers.getContractFactory("MarketFactory");
  const factory = await Factory.deploy(deployer.address);
  await factory.waitForDeployment();
  const factoryAddr = await factory.getAddress();
  console.log("MarketFactory deployed to:", factoryAddr);

  const now = Math.floor(Date.now() / 1000);

  for (const m of MARKETS) {
    const resolutionTime = now + m.days * 86400;
    const tx = await factory.createMarket(
      m.title, m.description, m.category,
      resolutionTime, m.fee,
      { value: ethers.parseEther(m.liquidity) }
    );
    await tx.wait();
    console.log(`  ✓ ${m.category.padEnd(14)} ${m.title.slice(0, 55)}`);
  }

  console.log(`\nTotal markets deployed: ${await factory.getMarketCount()}`);
  console.log("\n--- Copy this to frontend/src/hooks/useContracts.ts ---");
  console.log(`export const FACTORY_ADDRESS = '${factoryAddr}'`);

  await conn.close();
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
