export const POLLEN_BOUNTY_ABI = [
  {
    type: "constructor",
    inputs: [
      { name: "_worldId", type: "address" },
      { name: "_usdc", type: "address" },
      { name: "_appId", type: "string" },
      { name: "_actionId", type: "string" },
    ],
  },
  {
    type: "function",
    name: "createBounty",
    stateMutability: "nonpayable",
    inputs: [
      { name: "amountPerReferral", type: "uint256" },
      { name: "totalBudget", type: "uint256" },
      { name: "descriptionCID", type: "bytes32" },
    ],
    outputs: [{ name: "bountyId", type: "uint256" }],
  },
  {
    type: "function",
    name: "claimReferral",
    stateMutability: "nonpayable",
    inputs: [
      { name: "bountyId", type: "uint256" },
      { name: "referrer", type: "address" },
      { name: "root", type: "uint256" },
      { name: "nullifierHash", type: "uint256" },
      { name: "proof", type: "uint256[8]" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "getBounty",
    stateMutability: "view",
    inputs: [{ name: "bountyId", type: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "creator", type: "address" },
          { name: "token", type: "address" },
          { name: "amountPerReferral", type: "uint256" },
          { name: "remainingBudget", type: "uint256" },
          { name: "descriptionCID", type: "bytes32" },
          { name: "paused", type: "bool" },
          { name: "totalClaimed", type: "uint256" },
          { name: "claimCount", type: "uint256" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "getBountyNullifier",
    stateMutability: "view",
    inputs: [{ name: "bountyId", type: "uint256" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "topUpBounty",
    stateMutability: "nonpayable",
    inputs: [
      { name: "bountyId", type: "uint256" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "withdrawBudget",
    stateMutability: "nonpayable",
    inputs: [{ name: "bountyId", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "togglePause",
    stateMutability: "nonpayable",
    inputs: [{ name: "bountyId", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "hasClaimed",
    stateMutability: "view",
    inputs: [
      { name: "nullifierHash", type: "uint256" },
      { name: "bountyId", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "event",
    name: "BountyCreated",
    inputs: [
      { name: "bountyId", type: "uint256", indexed: true },
      { name: "creator", type: "address", indexed: true },
      { name: "amountPerReferral", type: "uint256", indexed: false },
      { name: "totalBudget", type: "uint256", indexed: false },
      { name: "descriptionCID", type: "bytes32", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ReferralClaimed",
    inputs: [
      { name: "bountyId", type: "uint256", indexed: true },
      { name: "referrer", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "nullifierHash", type: "uint256", indexed: false },
    ],
  },
] as const;

export const ERC20_ABI = [
  {
    type: "function",
    name: "approve",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "allowance",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;
