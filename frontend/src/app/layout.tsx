import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nectar — Sybil-Resistant Referral Bounties",
  description:
    "Newsletter referral rewards locked on-chain, protected by World ID. No platform fees. No rule changes. No bots.",
  openGraph: {
    title: "Nectar — Referral Bounties on WorldChain",
    description: "Lock USDC rewards on-chain. Referrers claim with World ID proof.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-amber-50 text-slate-900 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
