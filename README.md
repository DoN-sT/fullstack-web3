# CertVault — Decentralized Certificate Registry

A fully decentralized Web3 application for issuing, verifying, and managing tamper-proof certificates on the Ethereum blockchain with IPFS storage.

**Zero centralized backends. Pure blockchain + IPFS + wallet-based auth.**

## 🏗️ Architecture

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Smart Contracts | Solidity 0.8.28 + Hardhat | Certificate issuance, verification, revocation |
| Frontend | Next.js 15 + Tailwind CSS v4 | User interface |
| Wallet Auth | RainbowKit + Wagmi + Viem | MetaMask, WalletConnect, etc. |
| Storage | IPFS via Pinata | Certificate files & metadata |
| Indexing | The Graph | Event indexing & GraphQL queries |
| Testnet | Ethereum Sepolia | Chain ID: 11155111 |

## 📋 Prerequisites

- **Node.js** v18+ and npm
- **MetaMask** or compatible Web3 wallet
- **Sepolia ETH** from [Alchemy Faucet](https://sepoliafaucet.com/) or [Google Cloud Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)
- **Alchemy/Infura** API key for Sepolia RPC
- **Pinata** account for IPFS (free tier works) — [app.pinata.cloud](https://app.pinata.cloud)
- **WalletConnect Project ID** from [Reown Cloud](https://cloud.reown.com/) (free)
- **The Graph Studio** account — [thegraph.com/studio](https://thegraph.com/studio/) (optional, for indexing)

## 🚀 Quick Start

### 1. Clone & Install

```bash
# Install contract dependencies
cd contracts
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# From the root directory
cp .env.example .env
```

Edit `.env` with your keys:
```env
PRIVATE_KEY=your_wallet_private_key
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
ETHERSCAN_API_KEY=your_etherscan_key
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_PINATA_JWT=your_pinata_jwt
NEXT_PUBLIC_PINATA_GATEWAY=your-gateway.mypinata.cloud
```

### 3. Compile & Test Contracts

```bash
cd contracts

# Compile
npx hardhat compile

# Run all 23 tests
npx hardhat test
```

### 4. Deploy Contracts

```bash
# Deploy to local Hardhat node (for development)
npx hardhat node  # In one terminal
npx hardhat run scripts/deploy.ts --network localhost  # In another

# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.ts --network sepolia
```

After deployment, copy the **proxy address** to your `.env`:
```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourDeployedProxyAddress
```

### 5. Run Frontend

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Deploy The Graph Subgraph (Optional)

```bash
# Install Graph CLI
npm install -g @graphprotocol/graph-cli@latest

# Update subgraph/subgraph.yaml with your contract address and start block

# Create subgraph in Subgraph Studio, then:
cd subgraph
graph codegen
graph build
graph deploy --studio certificate-registry
```

## 📁 Project Structure

```
fullstack-web3/
├── contracts/                    # Smart contracts (Hardhat)
│   ├── contracts/
│   │   ├── CertificateRegistry.sol      # V1 — Core logic
│   │   └── CertificateRegistryV2.sol    # V2 — Upgrade demo
│   ├── scripts/
│   │   ├── deploy.ts                    # UUPS proxy deployment
│   │   └── upgrade.ts                   # V1→V2 upgrade script
│   ├── test/
│   │   └── CertificateRegistry.test.ts  # 23 comprehensive tests
│   └── hardhat.config.ts
│
├── frontend/                     # Next.js application
│   └── src/
│       ├── app/
│       │   ├── page.tsx                 # Landing page
│       │   ├── issue/page.tsx           # Certificate issuance
│       │   ├── verify/page.tsx          # Certificate verification
│       │   ├── certificates/page.tsx    # My certificates
│       │   ├── providers.tsx            # Wagmi/RainbowKit providers
│       │   ├── layout.tsx               # Root layout
│       │   └── globals.css              # Design system
│       ├── components/
│       │   ├── Navbar.tsx               # Glassmorphism navbar
│       │   ├── IssueCertificate.tsx      # Issuance form
│       │   ├── VerifyCertificate.tsx     # Verification lookup
│       │   ├── MyCertificates.tsx        # Certificate grid
│       │   ├── CertificateCard.tsx       # Reusable card
│       │   └── TransactionStatus.tsx     # Tx lifecycle modal
│       └── lib/
│           ├── contract.ts              # ABI & address
│           ├── pinata.ts                # IPFS upload utils
│           └── graph.ts                 # The Graph queries
│
├── subgraph/                     # The Graph subgraph
│   ├── schema.graphql
│   ├── subgraph.yaml
│   └── src/mapping.ts
│
├── docs/
│   └── ARCHITECTURE.md           # Detailed architecture docs
├── .env.example                  # Environment template
└── README.md                     # This file
```

## 🔧 Smart Contract Details

### Upgradeability (UUPS Pattern)

The contract uses the UUPS (Universal Upgradeable Proxy Standard) pattern:

```
┌──────────────┐     delegatecall     ┌─────────────────────┐
│  ERC1967      │ ──────────────────▶  │  CertificateRegistry │
│  Proxy        │                      │  (Implementation)    │
│  (Permanent   │                      │  (Replaceable)       │
│   Address)    │                      └─────────────────────┘
└──────────────┘
```

- **Proxy address** remains constant (users always interact with this)
- **Implementation** can be upgraded by the owner
- **Storage** is preserved across upgrades

### Upgrading to V2

```bash
cd contracts
npx hardhat run scripts/upgrade.ts --network sepolia
```

V2 adds:
- `setCertificateDescription()` — Add on-chain descriptions
- `getCertificateDescription()` — Read descriptions
- Updated `version()` → returns "2.0.0"

## 🌐 Decentralized Hosting

### Deploy Frontend to IPFS

```bash
cd frontend
npm run build

# Upload the .next/static output or use next export for static hosting
# Using Fleek or direct IPFS upload via Pinata
```

### ENS Domain (Optional)

1. Register an ENS name on Sepolia: [app.ens.domains](https://app.ens.domains/)
2. Set the content hash to your IPFS CID
3. Access via: `yourname.eth.limo`

## 📜 License

MIT
