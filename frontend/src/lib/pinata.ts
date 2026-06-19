/**
 * IPFS utilities using Pinata SDK
 *
 * For production usage, configure your Pinata JWT and gateway in .env:
 *   NEXT_PUBLIC_PINATA_JWT=your_jwt_here
 *   NEXT_PUBLIC_PINATA_GATEWAY=your-gateway.mypinata.cloud
 *
 * For local development/demo, files are simulated with placeholder CIDs.
 */

const PINATA_JWT = process.env.NEXT_PUBLIC_PINATA_JWT || "";
const PINATA_GATEWAY = process.env.NEXT_PUBLIC_PINATA_GATEWAY || "gateway.pinata.cloud";

/**
 * Uploads a file to IPFS via Pinata's API
 * @param file - The File object to upload
 * @returns The IPFS CID (Content Identifier)
 */
export async function uploadFileToIPFS(file: File): Promise<string> {
  if (!PINATA_JWT) {
    // Demo mode: return a placeholder CID
    console.warn("⚠️ Pinata JWT not configured. Using demo CID.");
    return `QmDemo${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PINATA_JWT}`,
    },
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Pinata upload failed: ${res.statusText}`);
  }

  const data = await res.json();
  return data.IpfsHash;
}

/**
 * Uploads a JSON metadata object to IPFS via Pinata
 * @param metadata - The metadata object to upload
 * @returns The IPFS CID of the metadata JSON
 */
export async function uploadMetadataToIPFS(
  metadata: Record<string, unknown>
): Promise<string> {
  if (!PINATA_JWT) {
    console.warn("⚠️ Pinata JWT not configured. Using demo CID.");
    return `QmMeta${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }

  const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${PINATA_JWT}`,
    },
    body: JSON.stringify({
      pinataContent: metadata,
      pinataMetadata: {
        name: `certificate-metadata-${Date.now()}`,
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Pinata metadata upload failed: ${res.statusText}`);
  }

  const data = await res.json();
  return data.IpfsHash;
}

/**
 * Constructs a gateway URL for accessing an IPFS file
 * @param cid - The IPFS Content Identifier
 * @returns Full gateway URL
 */
export function getIPFSUrl(cid: string): string {
  if (!cid) return "#";
  return `https://${PINATA_GATEWAY}/ipfs/${cid}`;
}
