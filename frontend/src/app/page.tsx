import Link from "next/link";

export default function Home() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold text-amber-600 mb-4">Nectar</h1>
        <p className="text-xl text-slate-600 mb-2">
          Newsletter referral bounties. On-chain. Sybil-proof.
        </p>
        <p className="text-sm text-slate-400">
          Powered by WorldChain + World ID
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-16">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-amber-100">
          <div className="text-2xl mb-3">🔒</div>
          <h3 className="font-semibold mb-2">Rules locked on-chain</h3>
          <p className="text-sm text-slate-500">
            Your referral rates are written to the contract. No platform can change them.
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-amber-100">
          <div className="text-2xl mb-3">🌍</div>
          <h3 className="font-semibold mb-2">One human, one claim</h3>
          <p className="text-sm text-slate-500">
            World ID proves real humans — bots and fake accounts cannot farm rewards.
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-amber-100">
          <div className="text-2xl mb-3">💵</div>
          <h3 className="font-semibold mb-2">Zero platform fees</h3>
          <p className="text-sm text-slate-500">
            USDC goes directly from creator to referrer. 100% of the bounty.
          </p>
        </div>
      </div>

      <div className="flex gap-4 justify-center">
        <Link
          href="/create"
          className="bg-amber-500 hover:bg-amber-600 text-white font-semibold px-8 py-3 rounded-xl transition-colors"
        >
          Post a Bounty
        </Link>
        <Link
          href="/bounties"
          className="bg-white hover:bg-amber-50 text-amber-600 font-semibold px-8 py-3 rounded-xl border border-amber-200 transition-colors"
        >
          Browse Bounties
        </Link>
      </div>

      <p className="text-center text-xs text-slate-400 mt-16">
        Open source · MIT License ·{" "}
        <a href="https://github.com/rocker-zhang/nectar-worldchain" className="underline">
          GitHub
        </a>
      </p>
    </main>
  );
}
