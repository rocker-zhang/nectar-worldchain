"use client";

import { useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseUnits } from "viem";
import { NECTAR_BOUNTY_ABI, ERC20_ABI } from "@/lib/abi";
import { CONTRACT_ADDRESSES, IS_MAINNET } from "@/lib/config";

const contracts = IS_MAINNET ? CONTRACT_ADDRESSES.mainnet : CONTRACT_ADDRESSES.testnet;

type Step = "form" | "approve" | "create" | "done";

export default function CreateBountyPage() {
  const { address, isConnected } = useAccount();
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState({
    title: "",
    description: "",
    amountPerReferral: "5",
    totalBudget: "100",
  });

  const { writeContractAsync: approve, isPending: isApproving } = useWriteContract();
  const { writeContractAsync: createBounty, isPending: isCreating, data: createTxHash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: createTxHash });

  const amountPerReferralUnits = parseUnits(form.amountPerReferral || "0", 6);
  const totalBudgetUnits = parseUnits(form.totalBudget || "0", 6);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!address) return;

    setStep("approve");
    await approve({
      address: contracts.usdc,
      abi: ERC20_ABI,
      functionName: "approve",
      args: [contracts.nectarBounty, totalBudgetUnits],
    });

    setStep("create");
    await createBounty({
      address: contracts.nectarBounty,
      abi: NECTAR_BOUNTY_ABI,
      functionName: "createBounty",
      args: [amountPerReferralUnits, totalBudgetUnits, "0x" + "0".repeat(64) as `0x${string}`],
    });

    setStep("done");
  }

  if (!isConnected) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p className="text-slate-500">Connect your wallet to post a bounty.</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-amber-600 mb-2">Post a Referral Bounty</h1>
      <p className="text-slate-500 mb-8 text-sm">
        Lock USDC in a smart contract. Referrers claim rewards by proving humanity with World ID.
      </p>

      {step === "done" && isSuccess ? (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
          <div className="text-3xl mb-2">🎉</div>
          <p className="font-semibold text-green-700">Bounty created successfully!</p>
          <p className="text-sm text-green-600 mt-1">Your USDC is locked. Share the bounty link with referrers.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1">Bounty title</label>
            <input
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              placeholder="Subscribe to my newsletter"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What should referrers do?</label>
            <textarea
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 h-24 resize-none"
              placeholder="Refer someone to subscribe to The Weekly Brief newsletter..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Reward per referral (USDC)</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                value={form.amountPerReferral}
                onChange={(e) => setForm({ ...form, amountPerReferral: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Total budget (USDC)</label>
              <input
                type="number"
                min="1"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                value={form.totalBudget}
                onChange={(e) => setForm({ ...form, totalBudget: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="bg-amber-50 rounded-xl p-4 text-sm text-amber-700">
            <p>
              Max referrals:{" "}
              <strong>
                {form.totalBudget && form.amountPerReferral
                  ? Math.floor(Number(form.totalBudget) / Number(form.amountPerReferral))
                  : "–"}
              </strong>
            </p>
            <p className="mt-1 text-amber-500 text-xs">Platform fee: 0% — all USDC goes to referrers</p>
          </div>

          <button
            type="submit"
            disabled={isApproving || isCreating || isConfirming}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            {step === "approve"
              ? "Approving USDC..."
              : step === "create"
              ? isConfirming
                ? "Confirming..."
                : "Creating bounty..."
              : "Lock USDC & Create Bounty"}
          </button>
        </form>
      )}
    </div>
  );
}
