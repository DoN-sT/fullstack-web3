# CertVault Architecture

## Overview

CertVault is a **fully decentralized** certificate registry dApp with zero centralized backends. Every component — from data storage to frontend hosting — can operate without centralized servers.

## System Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                             │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                Next.js Frontend (IPFS Hosted)                │ │
│  │                                                             │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │ │
│  │  │  RainbowKit   │  │  Wagmi/Viem  │  │  Pinata Client   │  │ │
│  │  │  (Wallet UI)  │  │  (Contract)  │  │  (IPFS Upload)   │  │ │
│  │  └──────┬───────┘  └──────┬───────┘  └───────┬──────────┘  │ │
│  └─────────┼─────────────────┼──────────────────┼──────────────┘ │
│            │                 │                  │                │
└────────────┼─────────────────┼──────────────────┼────────────────┘
             │                 │                  │
    ┌────────▼────────┐ ┌──────▼──────┐  ┌────────▼────────┐
    │    MetaMask /    │ │  Ethereum   │  │      IPFS       │
    │  WalletConnect   │ │  Sepolia    │  │   (Pinata)      │
    │  (Wallet Signer) │ │  Testnet    │  │                 │
    └─────────────────┘ └──────┬──────┘  └─────────────────┘
                               │
                        ┌──────▼──────┐
                        │  The Graph  │
                        │  Subgraph   │
                        │  (Indexer)  │
                        └─────────────┘
```

## Component Details

### 1. Smart Contracts (Ethereum Sepolia)

**Contract**: `CertificateRegistry.sol`
- **Pattern**: UUPS Upgradeable Proxy (ERC-1967)
- **Inherits**: `Initializable`, `OwnableUpgradeable`, `UUPSUpgradeable`
- **Solidity**: 0.8.28 with optimizer enabled

**Core Functions**:
| Function | Access | Description |
|----------|--------|-------------|
| `issueCertificate()` | Owner only | Issues a new certificate with IPFS hashes |
| `revokeCertificate()` | Owner only | Revokes an issued certificate |
| `verifyCertificate()` | Public | Returns full certificate details |
| `getCertificatesByRecipient()` | Public | Returns cert IDs for an address |

**Events** (indexed for The Graph):
- `CertificateIssued(id, issuer, recipient, ipfsHash, metadataHash, timestamp)`
- `CertificateRevoked(id, revoker, timestamp)`

**Upgrade Path**: V1 → V2 adds on-chain descriptions and metadata updates. Storage layout is preserved across upgrades.

### 2. Frontend (Next.js + Tailwind CSS)

**Stack**:
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS v4 with custom design system
- **Wallet**: RainbowKit + Wagmi + Viem
- **State**: React Query (via Wagmi)

**Pages**:
| Route | Purpose | Auth |
|-------|---------|------|
| `/` | Landing page with features & stats | Public |
| `/issue` | Certificate issuance form | Owner only |
| `/verify` | Certificate verification lookup | Public |
| `/certificates` | User's received certificates | Wallet required |

### 3. Decentralized Storage (IPFS via Pinata)

**Upload Flow**:
1. User selects certificate file (PDF/image)
2. File → Pinata API → IPFS → returns CID
3. Metadata JSON → Pinata API → IPFS → returns metadata CID
4. Both CIDs → Smart contract `issueCertificate()`

**Retrieval**:
- CIDs stored on-chain are used to construct gateway URLs
- Files served via Pinata's dedicated IPFS gateway

### 4. Indexing (The Graph)

**Subgraph Entities**:
- `Certificate`: Individual certificate records
- `Issuer`: Aggregated issuer data
- `Recipient`: Aggregated recipient data
- `RegistryStats`: Global statistics (singleton)

**Event Handlers**:
- `handleCertificateIssued()`: Creates Certificate + updates Issuer/Recipient/Stats
- `handleCertificateRevoked()`: Updates Certificate revocation status + Stats

### 5. Wallet Authentication

- **No centralized auth**: All authentication is wallet-based
- **Supported wallets**: MetaMask, WalletConnect, Coinbase Wallet, and more (via RainbowKit)
- **Transaction signing**: All write operations signed directly by user's wallet
- **Owner verification**: Frontend checks `owner()` on-chain to gate issuance UI

## Security Model

1. **Access Control**: Only contract owner can issue/revoke certificates
2. **Upgrade Safety**: UUPS pattern with owner-only `_authorizeUpgrade()`
3. **Input Validation**: Custom errors for empty hashes and zero addresses
4. **Immutability**: Once issued, certificate IPFS hashes cannot be modified
5. **No Backend Keys**: Wallet private keys never leave the user's device

## Data Flow

```
Issue Certificate:
  User → Upload file to IPFS (Pinata)
       → Upload metadata to IPFS (Pinata)
       → Sign tx with wallet
       → Smart contract stores CIDs on-chain
       → Event emitted → The Graph indexes

Verify Certificate:
  User → Enter cert ID
       → Frontend reads contract via RPC
       → Returns issuer, recipient, CIDs, status
       → CIDs → IPFS gateway URLs for file access

My Certificates:
  User → Connect wallet
       → Frontend reads contract for user's cert IDs
       → Fetches each cert's details
       → Displays in card grid
```
