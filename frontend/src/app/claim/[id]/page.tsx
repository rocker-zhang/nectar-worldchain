"use client";

import { IDKitWidget, VerificationLevel, ISuccessResult } from "@worldcoin/idkit";
import { useWriteContract, useReadContract, useAccount } from "wagmi";
import { POLLEN_BOUNTY_ABI } from "@/lib/abi";
import { CONTRACT_ADDRESSES, IS_MAINNET, WORLD_APP_ID } from "@/lib/config";
import { formatUnits } from "viem";
import { use } from "react";

const contracts = IS_MAINNET ? CONTRACT_ADDRESSES.mainnet : CONTRACT_ADDRESSES.testnet;

export default function ClaimPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const bountyId = BigInt(id);
  const { address } = useAccount();

  const { data: bounty } = useReadContract({
    address: contracts.pollenBounty,
    abi: POLLEN_BOUNTY_ABI,
    functionName: "getBounty",
    args: [bountyId],
  });

  // Fetch the per-bounty externalNullifier so the World ID proof is
  // scoped to this specific bounty — prevents cross-bounty proof replay.
  const { data: perBountyNullifier } = useReadContract({
    address: contracts.pollenBounty,
    abi: POLLEN_BOUNTY_ABI,
    functionName: "getBountyNullifier",
    args: [bountyId],
  });

  const { writeContractAsync: claim, isPending, isSuccess } = useWriteContract();

  async function onWorldIdSuccess(result: ISuccessResult) {
    if (!address) return;

    const proofArr = result.proof
      .replace(/0x/g, "")
      .match(/.{64}/g)!
      .map((x: string) => BigInt("0x" + x)) as [
      bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint
    ];

    await claim({
      address: contracts.pollenBounty,
      abi: POLLEN_BOUNTY_ABI,
      functionName: "claimReferral",
      args: [
        bountyId,
        address,
        BigInt(result.merkle_root),
        BigInt(result.nullifier_hash),
        proofArr,
      ],
    });
  }

  if (!bounty || perBountyNullifier === undefined) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p className="text-slate-400">Loading bounty...</p>
      </div>
    );
  }

  const rewardFormatted   = formatUnits(bounty.amountPerReferral, 6);
  const remainingFormatted = formatUnits(bounty.remainingBudget, 6);
  const isSoldOut = bounty.remainingBudget < bounty.amountPerReferral;

  // IDKit expects action as a string; we encode the per-bounty nullifier so
  // the proof is cryptographically bound to this bounty.
  const actionId = `pollen-bounty-${perBountyNullifier.toString()}`;

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-amber-100">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Claim Your Reward</h1>

        <div className="bg-amber-50 rounded-xl p-4 my-6">
          <p className="text-3xl font-bold text-amber-600">${rewardFormatted} USDC</p>
          <p className="text-sm text-amber-500 mt-1">per referral · ${remainingFormatted} remaining</p>
        </div>

        {isSuccess ? (
          <div className="text-center py-4">
            <div className="text-3xl mb-2">✅</div>
            <p className="font-semibold text-green-700">Reward claimed!</p>
            <p className="text-sm text-slate-400 mt-1">${rewardFormatted} USDC sent to your wallet.</p>
          </div>
        ) : isSoldOut ? (
          <p className="text-center text-slate-400 py-4">This bounty has run out of funds.</p>
        ) : bounty.paused ? (
          <p className="text-center text-slate-400 py-4">This bounty is currently paused.</p>
        ) : (
          <>
            <p className="text-sm text-slate-500 mb-6">
              Verify with World ID to prove you&apos;re a unique human. One claim per person, per bounty.
            </p>

            <IDKitWidget
              app_id={WORLD_APP_ID}
              action={actionId}
              verification_level={VerificationLevel.Orb}
              handleVerify={onWorldIdSuccess}
              onSuccess={() => {}}
            >
              {({ open }) => (
                <button
                  onClick={open}
                  disabled={isPending || !address}
                  className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <span>🌍</span>
                  {isPending ? "Claiming..." : "Verify with World ID & Claim"}
                </button>
              )}
            </IDKitWidget>

            {!address && (
              <p className="text-center text-xs text-slate-400 mt-3">Connect your wallet first</p>
            )}
          </>
        )}

        <p className="text-xs text-slate-400 text-center mt-6">
          {bounty.claimCount.toString()} referrals claimed so far
        </p>
      </div>
    </div>
  );
}
