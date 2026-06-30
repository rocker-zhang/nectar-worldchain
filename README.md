# Pollen — Sybil-Resistant Referral Bounties on WorldChain

Newsletter referral programs, rebuilt on-chain. No platform fees, no unilateral rule changes, no bots.

## Why

Platforms like Beehiiv charge 30% and can change referral rates without notice. Sybil attacks (one person, 100 fake emails) drain budgets with no recourse. Pollen fixes both:

- **Rules locked in a smart contract** — no one can change the bounty terms after creation
- **World ID proof** — one real human = one claim, per bounty. Bots and multi-account farmers are excluded at the protocol level
- **Zero fees** — USDC flows directly from creator to referrer via `SafeERC20`

## Architecture

```
Creator                    Referrer                     Smart Contract
  │                           │                              │
  │  createBounty()           │                              │
  │  Lock 100 USDC ──────────────────────────────────────►  │
  │  5 USDC per referral      │                              │
  │                           │  World ID ZK proof           │
  │                           │  claimReferral() ──────────► │
  │                           │                   verify    │
  │                           │◄── 5 USDC ─────────────────  │
```

### Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | Next.js 14 + Tailwind + Vercel      |
| Contract    | Solidity 0.8.24 + Foundry           |
| Identity    | Worldcoin SDK (`@worldcoin/idkit`)  |
| Payments    | Native USDC on WorldChain           |
| Storage     | IPFS (task descriptions)            |
| Chain       | WorldChain L2 (chain ID: 480)       |

## Contract

**`PollenBounty.sol`** — core escrow + verification logic

```solidity
// Creator: lock USDC and set reward rules
createBounty(amountPerReferral, totalBudget, descriptionCID)

// Referrer: claim with World ID proof (one claim per nullifier per bounty)
claimReferral(bountyId, referrer, root, nullifierHash, proof)

// Anyone: inspect a bounty's rules and remaining budget
getBounty(bountyId) → BountyInfo
```

Security patterns: `ReentrancyGuard`, `SafeERC20`, nullifier-based double-spend prevention.

## Deployed Contracts

| Network              | Address   |
|----------------------|-----------|
| WorldChain Mainnet   | TBD       |
| WorldChain Testnet   | TBD       |

## Quickstart

```bash
# Install
make install

# Run tests
make test-contracts

# Local frontend
make dev

# Deploy to testnet
cp .env.example .env  # fill in PRIVATE_KEY, WORLD_APP_ID
make deploy-testnet
```

## License

MIT
