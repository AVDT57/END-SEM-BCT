// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./PredictionMarket.sol";

/**
 * @title MarketFactory
 * @notice Deploys and tracks PredictionMarket contracts.
 *         Manages global configuration: oracle address and fee bounds.
 */
contract MarketFactory {
    address public owner;
    address public oracleAddress;

    uint256 public minFeePercent = 10;  // 0.1%
    uint256 public maxFeePercent = 500; // 5%

    uint256 public marketCount;
    mapping(uint256 => address) public markets;
    mapping(address => bool) public isMarket;

    event MarketCreated(
        uint256 indexed marketId,
        address indexed marketAddress,
        address indexed creator,
        string title,
        uint256 resolutionTime
    );
    event OracleUpdated(address indexed oldOracle, address indexed newOracle);
    event FeeBoundsUpdated(uint256 minFee, uint256 maxFee);
    event OwnershipTransferred(address indexed oldOwner, address indexed newOwner);

    error Unauthorized();
    error FeeTooLow();
    error FeeTooHigh();
    error InvalidResolutionTime();
    error InvalidOracle();

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    constructor(address _oracle) {
        owner = msg.sender;
        oracleAddress = _oracle;
    }

    /**
     * @notice Create a new prediction market.
     * @param title           Market question
     * @param description     Detailed description
     * @param category        One of: Crypto, Technology, Sports, Entertainment, Politics, Science
     * @param resolutionTime  Unix timestamp when market can be resolved
     * @param feePercent      Trading fee in basis points (e.g. 200 = 2%)
     */
    function createMarket(
        string calldata title,
        string calldata description,
        string calldata category,
        uint256 resolutionTime,
        uint256 feePercent
    ) external payable returns (address marketAddress) {
        if (resolutionTime <= block.timestamp) revert InvalidResolutionTime();
        if (feePercent < minFeePercent) revert FeeTooLow();
        if (feePercent > maxFeePercent) revert FeeTooHigh();

        uint256 marketId = marketCount++;

        PredictionMarket market = new PredictionMarket{value: msg.value}(
            title,
            description,
            category,
            resolutionTime,
            feePercent,
            oracleAddress,
            msg.sender  // creator is admin
        );

        marketAddress = address(market);
        markets[marketId] = marketAddress;
        isMarket[marketAddress] = true;

        emit MarketCreated(marketId, marketAddress, msg.sender, title, resolutionTime);
    }

    // ─── Admin ────────────────────────────────────────────────────────────────

    function setOracleAddress(address newOracle) external onlyOwner {
        if (newOracle == address(0)) revert InvalidOracle();
        emit OracleUpdated(oracleAddress, newOracle);
        oracleAddress = newOracle;
    }

    function setFeeBounds(uint256 minFee, uint256 maxFee) external onlyOwner {
        require(minFee <= maxFee, "min > max");
        require(maxFee <= 1000, "max fee 10%");
        minFeePercent = minFee;
        maxFeePercent = maxFee;
        emit FeeBoundsUpdated(minFee, maxFee);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Zero address");
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    // ─── Views ────────────────────────────────────────────────────────────────

    function getMarket(uint256 marketId) external view returns (address) {
        return markets[marketId];
    }

    function getMarketCount() external view returns (uint256) {
        return marketCount;
    }

    /**
     * @notice Batch-fetch market data for the frontend.
     */
    function getMarketDataBatch(uint256[] calldata ids)
        external view
        returns (PredictionMarket.MarketData[] memory data)
    {
        data = new PredictionMarket.MarketData[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            address addr = markets[ids[i]];
            if (addr != address(0)) {
                data[i] = PredictionMarket(payable(addr)).getMarketDataStruct(ids[i]);
            }
        }
    }
}
