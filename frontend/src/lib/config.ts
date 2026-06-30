import { http, createConfig } from "wagmi";
import { defineChain } from "viem";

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

export const wagmiConfig = createConfig({
  chains: [worldchainTestnet, worldchainMainnet],
  transports: {
    [worldchainTestnet.id]: http(),
    [worldchainMainnet.id]: http(),
  },
});

export const CONTRACT_ADDRESSES = {
  testnet: {
    nectarBounty: process.env.NEXT_PUBLIC_CONTRACT_TESTNET as `0x${string}`,
    usdc: "0x66c7CF60C6c28a56a3A0ef65B97fE0Ff04a7a6B" as `0x${string}`,
  },
  mainnet: {
    nectarBounty: process.env.NEXT_PUBLIC_CONTRACT_MAINNET as `0x${string}`,
    usdc: "0x79A02482A880bCE3F13e09Da970dC34db4CD24d1" as `0x${string}`,
  },
};

export const WORLD_APP_ID = process.env.NEXT_PUBLIC_WORLD_APP_ID as `app_${string}`;
export const IS_MAINNET = process.env.NEXT_PUBLIC_NETWORK === "mainnet";
