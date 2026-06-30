// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test, console2} from "forge-std/Test.sol";
import {NectarBounty} from "../src/NectarBounty.sol";
import {IWorldID} from "../src/interfaces/IWorldID.sol";
import {ERC20Mock} from "@openzeppelin/contracts/mocks/token/ERC20Mock.sol";

contract MockWorldID is IWorldID {
    bool public shouldRevert;

    function setShouldRevert(bool _revert) external {
        shouldRevert = _revert;
    }

    function verifyProof(
        uint256,
        uint256,
        uint256,
        uint256,
        uint256,
        uint256[8] calldata
    ) external view {
        if (shouldRevert) revert("InvalidProof");
    }
}

contract NectarBountyTest is Test {
    NectarBounty public bounty;
    ERC20Mock public usdc;
    MockWorldID public worldId;

    address creator  = address(0x1);
    address referrer = address(0x2);
    address claimer  = address(0x3); // person calling claimReferral (different from referrer)

    uint256 constant AMOUNT_PER_REFERRAL = 5e6;   // 5 USDC
    uint256 constant TOTAL_BUDGET        = 100e6;  // 100 USDC

    function setUp() public {
        usdc    = new ERC20Mock();
        worldId = new MockWorldID();
        bounty  = new NectarBounty(worldId, address(usdc), "app_test", "referral");

        usdc.mint(creator, TOTAL_BUDGET * 10);
        vm.prank(creator);
        usdc.approve(address(bounty), type(uint256).max);
    }

    // ── createBounty ──────────────────────────────────────────────────────

    function test_CreateBounty() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        NectarBounty.Bounty memory b = bounty.getBounty(id);
        assertEq(b.creator, creator);
        assertEq(b.amountPerReferral, AMOUNT_PER_REFERRAL);
        assertEq(b.remainingBudget, TOTAL_BUDGET);
        assertEq(usdc.balanceOf(address(bounty)), TOTAL_BUDGET);
    }

    function test_CreateBountyZeroAmountReverts() public {
        vm.prank(creator);
        vm.expectRevert(NectarBounty.ZeroAmount.selector);
        bounty.createBounty(0, TOTAL_BUDGET, bytes32(0));
    }

    function test_CreateBountyBudgetSmallerThanRewardReverts() public {
        vm.prank(creator);
        vm.expectRevert(NectarBounty.ZeroAmount.selector);
        bounty.createBounty(AMOUNT_PER_REFERRAL, AMOUNT_PER_REFERRAL - 1, bytes32(0));
    }

    // ── claimReferral ─────────────────────────────────────────────────────

    function test_ClaimReferral() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        uint256[8] memory proof;
        // claimer != referrer — valid
        vm.prank(claimer);
        bounty.claimReferral(id, referrer, 0, 1234, proof);

        assertEq(usdc.balanceOf(referrer), AMOUNT_PER_REFERRAL);
        assertEq(bounty.hasClaimed(1234, id), true);
    }

    function test_DoubleClaimReverts() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        uint256[8] memory proof;
        vm.prank(claimer);
        bounty.claimReferral(id, referrer, 0, 1234, proof);

        vm.expectRevert(NectarBounty.AlreadyClaimed.selector);
        vm.prank(claimer);
        bounty.claimReferral(id, referrer, 0, 1234, proof);
    }

    function test_SelfReferralReverts() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        uint256[8] memory proof;
        // claimer tries to pay themselves
        vm.prank(referrer);
        vm.expectRevert(NectarBounty.SelfReferral.selector);
        bounty.claimReferral(id, referrer, 0, 9999, proof);
    }

    function test_ZeroAddressReferrerReverts() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        uint256[8] memory proof;
        vm.expectRevert(NectarBounty.SelfReferral.selector);
        bounty.claimReferral(id, address(0), 0, 9999, proof);
    }

    function test_InvalidProofReverts() public {
        worldId.setShouldRevert(true);
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        uint256[8] memory proof;
        vm.expectRevert("InvalidProof");
        vm.prank(claimer);
        bounty.claimReferral(id, referrer, 0, 9999, proof);
    }

    function test_PausePreventsClam() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        vm.prank(creator);
        bounty.togglePause(id);

        uint256[8] memory proof;
        vm.expectRevert(NectarBounty.BountyPaused.selector);
        vm.prank(claimer);
        bounty.claimReferral(id, referrer, 0, 1234, proof);
    }

    function test_InsufficientBudgetReverts() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, AMOUNT_PER_REFERRAL, bytes32(0));

        uint256[8] memory proof;
        vm.prank(claimer);
        bounty.claimReferral(id, referrer, 0, 1, proof);

        vm.expectRevert(NectarBounty.InsufficientBudget.selector);
        vm.prank(claimer);
        bounty.claimReferral(id, address(0x4), 0, 2, proof);
    }

    // ── withdrawBudget ────────────────────────────────────────────────────

    function test_WithdrawBudget() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        vm.prank(creator);
        bounty.withdrawBudget(id);

        assertEq(usdc.balanceOf(creator), TOTAL_BUDGET * 10);
        assertEq(bounty.getBounty(id).remainingBudget, 0);
    }

    function test_WithdrawAlreadyEmptyReverts() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        vm.prank(creator);
        bounty.withdrawBudget(id);

        vm.prank(creator);
        vm.expectRevert(NectarBounty.ZeroAmount.selector);
        bounty.withdrawBudget(id);
    }

    function test_WithdrawNonCreatorReverts() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        vm.prank(referrer);
        vm.expectRevert(NectarBounty.OnlyCreator.selector);
        bounty.withdrawBudget(id);
    }

    // ── topUpBounty ───────────────────────────────────────────────────────

    function test_TopUpBountyCreatorOnly() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        usdc.mint(referrer, TOTAL_BUDGET);
        vm.prank(referrer);
        usdc.approve(address(bounty), type(uint256).max);

        // Non-creator should be rejected
        vm.prank(referrer);
        vm.expectRevert(NectarBounty.OnlyCreator.selector);
        bounty.topUpBounty(id, TOTAL_BUDGET);
    }

    function test_TopUpBountyCreatorSucceeds() public {
        vm.prank(creator);
        uint256 id = bounty.createBounty(AMOUNT_PER_REFERRAL, TOTAL_BUDGET, bytes32(0));

        vm.prank(creator);
        bounty.topUpBounty(id, TOTAL_BUDGET);

        assertEq(bounty.getBounty(id).remainingBudget, TOTAL_BUDGET * 2);
    }

    // ── getBountyNullifier ────────────────────────────────────────────────

    function test_PerBountyNullifersDiffer() public {
        uint256 n0 = bounty.getBountyNullifier(0);
        uint256 n1 = bounty.getBountyNullifier(1);
        assertTrue(n0 != n1, "per-bounty nullifiers must differ");
    }
}
