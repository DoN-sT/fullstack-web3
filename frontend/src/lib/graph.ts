/**
 * The Graph - GraphQL queries for Certificate Registry subgraph
 *
 * Configure your subgraph endpoint in .env:
 *   NEXT_PUBLIC_SUBGRAPH_URL=https://api.studio.thegraph.com/query/YOUR_ID/certificate-registry/version/latest
 */

const SUBGRAPH_URL = process.env.NEXT_PUBLIC_SUBGRAPH_URL || "";

export interface CertificateEntity {
  id: string;
  certId: string;
  issuer: { id: string; address: string };
  recipient: { id: string; address: string };
  ipfsHash: string;
  metadataHash: string;
  issuedAt: string;
  revoked: boolean;
  revokedAt: string | null;
  blockNumber: string;
  transactionHash: string;
}

export interface RegistryStatsEntity {
  totalCertificates: string;
  totalIssuers: string;
  totalRecipients: string;
  totalRevoked: string;
}

/**
 * Execute a GraphQL query against the subgraph
 */
async function querySubgraph<T>(query: string): Promise<T | null> {
  if (!SUBGRAPH_URL) {
    console.warn("⚠️ Subgraph URL not configured.");
    return null;
  }

  try {
    const res = await fetch(SUBGRAPH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });

    if (!res.ok) throw new Error(`Subgraph query failed: ${res.statusText}`);

    const json = await res.json();
    return json.data as T;
  } catch (err) {
    console.error("Subgraph query error:", err);
    return null;
  }
}

/**
 * Fetch certificates by recipient address
 */
export async function getCertificatesByRecipient(
  recipientAddress: string
): Promise<CertificateEntity[]> {
  const data = await querySubgraph<{ certificates: CertificateEntity[] }>(`{
    certificates(
      where: { recipient: "${recipientAddress.toLowerCase()}" }
      orderBy: issuedAt
      orderDirection: desc
    ) {
      id
      certId
      issuer { id address }
      recipient { id address }
      ipfsHash
      metadataHash
      issuedAt
      revoked
      revokedAt
      blockNumber
      transactionHash
    }
  }`);

  return data?.certificates || [];
}

/**
 * Fetch global registry statistics
 */
export async function getRegistryStats(): Promise<RegistryStatsEntity | null> {
  const data = await querySubgraph<{ registryStats: RegistryStatsEntity }>(`{
    registryStats(id: "1") {
      totalCertificates
      totalIssuers
      totalRecipients
      totalRevoked
    }
  }`);

  return data?.registryStats || null;
}

/**
 * Fetch recent certificates (for landing page)
 */
export async function getRecentCertificates(
  limit: number = 10
): Promise<CertificateEntity[]> {
  const data = await querySubgraph<{ certificates: CertificateEntity[] }>(`{
    certificates(
      first: ${limit}
      orderBy: issuedAt
      orderDirection: desc
    ) {
      id
      certId
      issuer { id address }
      recipient { id address }
      ipfsHash
      metadataHash
      issuedAt
      revoked
      revokedAt
      blockNumber
      transactionHash
    }
  }`);

  return data?.certificates || [];
}
