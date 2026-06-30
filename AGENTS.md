@~/.claude/shared/pr-flow.md
@~/.claude/shared/polling.md

# Nectar WorldChain — Agent Instructions

Open-source, MIT-licensed. Owner mode: rocker-zhang.

## Commit identity

Name: Li Yuan Zhang
Email: zhang.rocker.liyuan@gmail.com
No Co-Authored-By: Claude lines. No "AI" anywhere in commit messages or PR body.

## Repo structure

- `contracts/` — Solidity + Foundry (NectarBounty.sol, tests, deploy scripts)
- `frontend/` — Next.js 14 + wagmi + @worldcoin/idkit
- `docs/` — milestones, architecture notes

## Key invariants

- `claimReferral` must always verify World ID proof before transferring USDC
- Nullifier→bountyId mapping must be checked before any state mutation (reentrancy + double-spend)
- ReentrancyGuard on all state-mutating contract functions
- Frontend never holds private keys — wagmi wallet connector only

## Code review checklist (before every PR)

1. All contract state mutations use `ReentrancyGuard` + `SafeERC20`
2. World ID `verifyProof` called before any token transfer
3. No hardcoded private keys or API secrets
4. TypeScript strict mode passes (`npm run typecheck`)
5. Forge tests pass (`forge test`)
6. No "AI" in any community-visible text

## Workflow

branch → PR (inside this repo) → AI review → merge to main
Deploy PRs: mainnet deploy only after testnet green + manual creator beta validation
