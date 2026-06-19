# Certificate Registry Subgraph

Indexes events from the CertificateRegistry smart contract on Sepolia for efficient querying.

## Entities
- **Certificate**: Individual certificate records with issuer, recipient, IPFS hashes, and status
- **Issuer**: Aggregated data for each certificate issuer
- **Recipient**: Aggregated data for each certificate recipient

## Events Tracked
- `CertificateIssued` — Creates new Certificate, Issuer, and Recipient entities
- `CertificateRevoked` — Updates Certificate revocation status

## Setup

1. Install the Graph CLI:
   ```bash
   npm install -g @graphprotocol/graph-cli@latest
   ```

2. Create a subgraph in [Subgraph Studio](https://thegraph.com/studio/)

3. Authenticate:
   ```bash
   graph auth --studio YOUR_DEPLOY_KEY
   ```

4. Update `subgraph.yaml` with your deployed contract address and start block

5. Generate types and build:
   ```bash
   graph codegen
   graph build
   ```

6. Deploy:
   ```bash
   graph deploy --studio certificate-registry
   ```
