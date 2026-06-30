import { http, createConfig } from "wagmi";
import { defineChain } from "viem";
import { injected, walletConnect } from "wagmi/connectors";

export const worldchainTestnet = defineChain({
  id: 4801,
  name: "World Chain Sepolia",
  nativeCurrency: { decimals: 18, name: "Ether", symbol: "ETH" },
  rpcUrls: {
    default: { http: ["https://worldchain-sepolia.g.alchemy.com/public"] },
  },
  blockExplorers: {
    default: { name: "WorldScan", url: "https://worldchain-sepolia.explorer.alchemy.com" },
  },
  testnet: true,
});

export const worldchainMainnet = defineChain({
  id: 480,
  name: "World Chain",
  nativeCurrency: { decimals: 18, name: "Ether", symbol: "ETH" },
  rpcUrls: {
    default: { http: ["https://worldchain-mainnet.g.alchemy.com/public"] },
  },
  blockExplorers: {
    default: { name: "WorldScan", url: "https://worldchain-mainnet.explorer.alchemy.com" },
  },
});

const WC_PROJECT_ID = process.env.NEXT_PUBLIC_WC_PROJECT_ID ?? "placeholder";

export const wagmiConfig = createConfig({
  chains: [worldchainTestnet, worldchainMainnet],
  connectors: [
    injected(),                                          // MetaMask / browser wallet
    walletConnect({ projectId: WC_PROJECT_ID }),         // WalletConnect v2 (World App)
  ],
  transports: {
    [worldchainTestnet.id]: http(),
    [worldchainMainnet.id]: http(),
  },
});

export const CONTRACT_ADDRESSES = {
  testnet: {
    pollenBounty: process.env.NEXT_PUBLIC_CONTRACT_TESTNET as `0x${string}`,
    usdc: "0x66c7CF60C6c28a56a3A0ef65B97fE0Ff04a7a6B" as `0x${string}`,
  },
  mainnet: {
    pollenBounty: process.env.NEXT_PUBLIC_CONTRACT_MAINNET as `0x${string}`,
    // Verified against WorldChain bridge registry 2024
    usdc: "0x79A02482A880bCE3F13e09Da970dC34db4CD24d1" as `0x${string}`,
  },
};

export const WORLD_APP_ID = process.env.NEXT_PUBLIC_WORLD_APP_ID as `app_${string}`;
export const IS_MAINNET = process.env.NEXT_PUBLIC_NETWORK === "mainnet";
