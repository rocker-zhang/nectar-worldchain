// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IWorldID} from "./interfaces/IWorldID.sol";
import {ByteHasher} from "./helpers/ByteHasher.sol";

/// @title NectarBounty
/// @notice Sybil-resistant referral bounty escrow for newsletter creators.
///         Bounty creators lock USDC; referrers claim per-referral rewards
///         by proving unique humanity via World ID.
contract NectarBounty is ReentrancyGuard {
    using SafeERC20 for IERC20;
    using ByteHasher for bytes;

    // ─── Errors ────────────────────────────────────────────────────────────
    error InvalidBounty();
    error InsufficientBudget();
    error AlreadyClaimed();
    error InvalidProof();
    error OnlyCreator();
    error BountyPaused();
    error ZeroAmount();
    error SelfReferral();

    // ─── Types ─────────────────────────────────────────────────────────────
    struct Bounty {
        address creator;
        address token;           // USDC address on WorldChain
        uint256 amountPerReferral;
        uint256 remainingBudget;
        bytes32 descriptionCID;  // raw SHA-256 digest (frontend prepends 0x1220 for IPFS CIDv0)
        bool paused;
        uint256 totalClaimed;
        uint256 claimCount;
    }

    // ─── State ─────────────────────────────────────────────────────────────
    IWorldID public immutable worldId;
    address public immutable usdc;
    uint256 public immutable groupId = 1; // Orb-verified group

    // Base nullifier derived from appId + actionId at deploy time.
    // Per-bounty nullifier = hash(baseNullifier, bountyId) — prevents
    // cross-bounty nullifierHash correlation (privacy).
    uint256 public immutable baseNullifier;

    uint256 public nextBountyId;
    mapping(uint256 => Bounty) public bounties;

    // nullifierHash => bountyId => claimed
    mapping(uint256 => mapping(uint256 => bool)) public claimed;

    // ─── Events ────────────────────────────────────────────────────────────
    event BountyCreated(
        uint256 indexed bountyId,
        address indexed creator,
        uint256 amountPerReferral,
        uint256 totalBudget,
        bytes32 descriptionCID
    );
    event ReferralClaimed(
        uint256 indexed bountyId,
        address indexed referrer,
        uint256 amount,
        uint256 nullifierHash
    );
    event BountyToppedUp(uint256 indexed bountyId, uint256 amount);
    event BountyWithdrawn(uint256 indexed bountyId, uint256 amount);
    event BountyPausedToggled(uint256 indexed bountyId, bool paused);

    // ─── Constructor ───────────────────────────────────────────────────────
    constructor(IWorldID _worldId, address _usdc, string memory _appId, string memory _actionId) {
        worldId = _worldId;
        usdc = _usdc;
        baseNullifier = abi.encodePacked(abi.encodePacked(_appId).hashToField(), _actionId).hashToField();
    }

    // ─── Creator actions ───────────────────────────────────────────────────

    /// @notice Lock USDC and create a referral bounty
    function createBounty(
        uint256 amountPerReferral,
        uint256 totalBudget,
        bytes32 descriptionCID
    ) external nonReentrant returns (uint256 bountyId) {
        if (amountPerReferral == 0 || totalBudget < amountPerReferral) revert ZeroAmount();

        bountyId = nextBountyId++;
        bounties[bountyId] = Bounty({
            creator: msg.sender,
            token: usdc,
            amountPerReferral: amountPerReferral,
            remainingBudget: totalBudget,
            descriptionCID: descriptionCID,
            paused: false,
            totalClaimed: 0,
            claimCount: 0
        });

        IERC20(usdc).safeTransferFrom(msg.sender, address(this), totalBudget);

        emit BountyCreated(bountyId, msg.sender, amountPerReferral, totalBudget, descriptionCID);
    }

    /// @notice Creator adds more budget to their bounty
    function topUpBounty(uint256 bountyId, uint256 amount) external nonReentrant {
        Bounty storage b = bounties[bountyId];
        if (b.creator == address(0)) revert InvalidBounty();
        // Restricted to creator — prevents third parties from reopening a paused bounty
        if (b.creator != msg.sender) revert OnlyCreator();
        if (amount == 0) revert ZeroAmount();

        b.remainingBudget += amount;
        IERC20(usdc).safeTransferFrom(msg.sender, address(this), amount);

        emit BountyToppedUp(bountyId, amount);
    }

    /// @notice Creator withdraws remaining budget (closes bounty)
    function withdrawBudget(uint256 bountyId) external nonReentrant {
        Bounty storage b = bounties[bountyId];
        if (b.creator != msg.sender) revert OnlyCreator();

        uint256 amount = b.remainingBudget;
        if (amount == 0) revert ZeroAmount();

        b.remainingBudget = 0;
        IERC20(usdc).safeTransfer(msg.sender, amount);

        emit BountyWithdrawn(bountyId, amount);
    }

    /// @notice Pause or unpause claiming on a bounty
    function togglePause(uint256 bountyId) external {
        Bounty storage b = bounties[bountyId];
        if (b.creator != msg.sender) revert OnlyCreator();
        b.paused = !b.paused;
        emit BountyPausedToggled(bountyId, b.paused);
    }

    // ─── Referrer actions ──────────────────────────────────────────────────

    /// @notice Claim referral reward — requires World ID proof of unique humanity
    /// @param bountyId      The bounty to claim from
    /// @param referrer      Address to receive the USDC reward (must differ from caller)
    /// @param root          World ID merkle root
    /// @param nullifierHash Unique per-action nullifier (prevents double-claim)
    /// @param proof         ZK proof bytes
    function claimReferral(
        uint256 bountyId,
        address referrer,
        uint256 root,
        uint256 nullifierHash,
        uint256[8] calldata proof
    ) external nonReentrant {
        // Prevent self-referral — caller cannot pay themselves
        if (referrer == msg.sender || referrer == address(0)) revert SelfReferral();

        Bounty storage b = bounties[bountyId];
        if (b.creator == address(0)) revert InvalidBounty();
        if (b.paused) revert BountyPaused();
        if (b.remainingBudget < b.amountPerReferral) revert InsufficientBudget();
        if (claimed[nullifierHash][bountyId]) revert AlreadyClaimed();

        // Derive a per-bounty nullifier so the same human's proofs across different
        // bounties are not linkable via the same nullifierHash.
        uint256 perBountyNullifier = abi.encodePacked(baseNullifier, bountyId).hashToField();

        // Verify the World ID proof on-chain
        worldId.verifyProof(
            root,
            groupId,
            abi.encodePacked(referrer).hashToField(),
            nullifierHash,
            perBountyNullifier,
            proof
        );

        // CEI: update all state before the external USDC transfer
        claimed[nullifierHash][bountyId] = true;
        b.remainingBudget -= b.amountPerReferral;
        b.totalClaimed += b.amountPerReferral;
        b.claimCount++;

        IERC20(usdc).safeTransfer(referrer, b.amountPerReferral);

        emit ReferralClaimed(bountyId, referrer, b.amountPerReferral, nullifierHash);
    }

    // ─── View ──────────────────────────────────────────────────────────────

    function getBounty(uint256 bountyId) external view returns (Bounty memory) {
        return bounties[bountyId];
    }

    function hasClaimed(uint256 nullifierHash, uint256 bountyId) external view returns (bool) {
        return claimed[nullifierHash][bountyId];
    }

    /// @notice Returns the per-bounty external nullifier — frontend must use this
    ///         as the `action` parameter when generating a World ID proof.
    function getBountyNullifier(uint256 bountyId) external view returns (uint256) {
        return abi.encodePacked(baseNullifier, bountyId).hashToField();
    }
}
