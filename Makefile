.PHONY: install build test fmt lint deploy-testnet deploy-mainnet

# ── Contracts ──────────────────────────────────────────────────────────────

install-contracts:
	cd contracts && forge install

build-contracts:
	cd contracts && forge build

test-contracts:
	cd contracts && forge test -vv

fmt-contracts:
	cd contracts && forge fmt

deploy-testnet:
	cd contracts && forge script script/Deploy.s.sol:DeployNectarBounty \
		--rpc-url worldchain_testnet \
		--broadcast \
		--verify \
		-vvvv

deploy-mainnet:
	cd contracts && MAINNET=true forge script script/Deploy.s.sol:DeployNectarBounty \
		--rpc-url worldchain_mainnet \
		--broadcast \
		--verify \
		-vvvv

# ── Frontend ───────────────────────────────────────────────────────────────

install-frontend:
	cd frontend && npm install

dev:
	cd frontend && npm run dev

build-frontend:
	cd frontend && npm run build

typecheck:
	cd frontend && npm run typecheck

# ── Combined ───────────────────────────────────────────────────────────────

install: install-contracts install-frontend

test: test-contracts typecheck

fmt: fmt-contracts
