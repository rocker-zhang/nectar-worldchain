# Nectar — Milestone Tracker

Last updated: 2026-06-30

## M0: Repository Setup (Day 0 — done)

**Goal**: Public repo live, base structure committed.

- [x] Git repo initialized
- [x] Contract scaffold (NectarBounty.sol, interfaces, helpers)
- [x] Foundry config + tests
- [x] Next.js 14 frontend scaffold (create/claim pages, wagmi config)
- [x] AGENTS.md with contributor rules
- [x] README.md
- [ ] GitHub repo created (rocker-zhang/nectar-worldchain)
- [ ] Branch protection enabled
- [ ] Forge dependencies installed (`forge install`)

**Success**: `git push` green, repo public on GitHub.

---

## M1: Web2 MVP (Week 1)

**Goal**: 5 real creators post bounties. Validate pain point without blockchain friction.

### Tasks
- [ ] Vercel deploy of frontend (no-contract mode, form → localStorage/API)
- [ ] Serverless API route: save bounty to KV store (Vercel KV or Upstash)
- [ ] Bounty listing page (`/bounties`)
- [ ] Referral submission form (no World ID yet, manual review)
- [ ] Email notification to creator when someone submits
- [ ] Outreach: 10 newsletter creators via Twitter/Farcaster

### Success criteria
- 5 creators create bounties with real USD values
- At least 10 referral submissions total
- Zero complaints about UX (bounty creation < 3 minutes)

### Risks
- Creators don't trust locking USDC on-chain yet → web2 first is the right call
- No anti-fraud in web2 mode → explicitly call this out to beta creators

---

## M2: Smart Contract + WorldChain Testnet (Week 2)

**Goal**: Full on-chain flow working end-to-end on WorldChain Sepolia.

### Tasks
- [ ] `forge install` — OpenZeppelin + World ID SDK contracts
- [ ] `forge test` — all unit tests green
- [ ] Deploy NectarBounty to WorldChain Testnet (chain ID: 4801)
- [ ] Update `CONTRACT_ADDRESSES.testnet` in frontend
- [ ] Integrate `@worldcoin/idkit` widget on claim page
- [ ] World ID Simulator testing (local + staging app)
- [ ] End-to-end test: create bounty → claim with test World ID
- [ ] Topup + withdraw flows tested

### Success criteria
- 3 full cycles (create → claim → receive USDC) on testnet
- World ID double-claim correctly rejected
- `forge test` 100% pass

### Risks
- WorldChain Sepolia RPC instability → use Alchemy endpoint with fallback
- World ID staging app needs approval → apply for app_id early (Day 1 of M1)

---

## M3: Mainnet Launch (Week 3)

**Goal**: Real USDC bounties live. Open source. Community launch.

### Tasks
- [ ] Security review of NectarBounty.sol (agent-assisted, cover top risks)
- [ ] Deploy to WorldChain Mainnet (chain ID: 480)
- [ ] Update README with deployed contract addresses
- [ ] Verify contract on WorldScan
- [ ] Launch post: WorldCoin developer forum
- [ ] Launch post: Farcaster (short demo video)
- [ ] Creator onboarding: migrate 2-3 M1 beta creators to on-chain

### Success criteria
- Contract verified on WorldScan
- At least 1 real USDC bounty created by a non-team creator
- 0 security incidents in first 48h

### Risks
- Gas spike on mainnet → WorldChain L2 fees are very low, acceptable
- Contract bug post-deploy → `withdrawBudget` allows creator to pull funds if needed

---

## Key addresses (fill in as deployed)

| Contract       | Network           | Address |
|----------------|-------------------|---------|
| NectarBounty   | WorldChain Testnet | TBD    |
| NectarBounty   | WorldChain Mainnet | TBD    |
| USDC           | WorldChain Testnet | 0x66c7CF60C6c28a56a3A0ef65B97fE0Ff04a7a6B |
| USDC           | WorldChain Mainnet | 0x79A02482A880bCE3F13e09Da970dC34db4CD24d1 |
| World ID       | WorldChain Testnet | 0x469449f251692E0779667583026b5A1E99512157 |
| World ID       | WorldChain Mainnet | 0x17B354dD2595411a0a2B8963B1E8A956Fd1A5A50 |
