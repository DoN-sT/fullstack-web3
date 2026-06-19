import { BigInt, Bytes } from "@graphprotocol/graph-ts";
import {
  CertificateIssued as CertificateIssuedEvent,
  CertificateRevoked as CertificateRevokedEvent,
} from "../generated/CertificateRegistry/CertificateRegistry";
import {
  Certificate,
  Issuer,
  Recipient,
  RegistryStats,
} from "../generated/schema";

// ============================================================
//                    HELPER FUNCTIONS
// ============================================================

/**
 * Loads or creates the global RegistryStats singleton entity.
 * @returns The RegistryStats entity with id "1"
 */
function getOrCreateStats(): RegistryStats {
  let stats = RegistryStats.load("1");
  if (stats == null) {
    stats = new RegistryStats("1");
    stats.totalCertificates = BigInt.fromI32(0);
    stats.totalIssuers = BigInt.fromI32(0);
    stats.totalRecipients = BigInt.fromI32(0);
    stats.totalRevoked = BigInt.fromI32(0);
  }
  return stats;
}

/**
 * Loads or creates an Issuer entity.
 * @param address - The issuer's Ethereum address
 * @returns The Issuer entity
 */
function getOrCreateIssuer(address: Bytes): Issuer {
  let id = address.toHexString();
  let issuer = Issuer.load(id);
  if (issuer == null) {
    issuer = new Issuer(id);
    issuer.address = address;
    issuer.totalIssued = BigInt.fromI32(0);

    // Update global stats
    let stats = getOrCreateStats();
    stats.totalIssuers = stats.totalIssuers.plus(BigInt.fromI32(1));
    stats.save();
  }
  return issuer;
}

/**
 * Loads or creates a Recipient entity.
 * @param address - The recipient's Ethereum address
 * @returns The Recipient entity
 */
function getOrCreateRecipient(address: Bytes): Recipient {
  let id = address.toHexString();
  let recipient = Recipient.load(id);
  if (recipient == null) {
    recipient = new Recipient(id);
    recipient.address = address;
    recipient.totalReceived = BigInt.fromI32(0);

    // Update global stats
    let stats = getOrCreateStats();
    stats.totalRecipients = stats.totalRecipients.plus(BigInt.fromI32(1));
    stats.save();
  }
  return recipient;
}

// ============================================================
//                    EVENT HANDLERS
// ============================================================

/**
 * Handles the CertificateIssued event.
 * Creates a new Certificate entity and updates Issuer, Recipient, and Stats.
 *
 * Event signature:
 * CertificateIssued(
 *   uint256 indexed id,
 *   address indexed issuer,
 *   address indexed recipient,
 *   string ipfsHash,
 *   string metadataHash,
 *   uint256 timestamp
 * )
 */
export function handleCertificateIssued(event: CertificateIssuedEvent): void {
  let certId = event.params.id;
  let id = certId.toString();

  // Create Certificate entity
  let certificate = new Certificate(id);
  certificate.certId = certId;
  certificate.ipfsHash = event.params.ipfsHash;
  certificate.metadataHash = event.params.metadataHash;
  certificate.issuedAt = event.params.timestamp;
  certificate.revoked = false;
  certificate.revokedAt = null;
  certificate.blockNumber = event.block.number;
  certificate.transactionHash = event.transaction.hash;

  // Link to Issuer entity
  let issuer = getOrCreateIssuer(event.params.issuer);
  issuer.totalIssued = issuer.totalIssued.plus(BigInt.fromI32(1));
  issuer.save();
  certificate.issuer = issuer.id;

  // Link to Recipient entity
  let recipient = getOrCreateRecipient(event.params.recipient);
  recipient.totalReceived = recipient.totalReceived.plus(BigInt.fromI32(1));
  recipient.save();
  certificate.recipient = recipient.id;

  certificate.save();

  // Update global stats
  let stats = getOrCreateStats();
  stats.totalCertificates = stats.totalCertificates.plus(BigInt.fromI32(1));
  stats.save();
}

/**
 * Handles the CertificateRevoked event.
 * Updates the Certificate entity's revoked status.
 *
 * Event signature:
 * CertificateRevoked(
 *   uint256 indexed id,
 *   address indexed revoker,
 *   uint256 timestamp
 * )
 */
export function handleCertificateRevoked(event: CertificateRevokedEvent): void {
  let id = event.params.id.toString();

  let certificate = Certificate.load(id);
  if (certificate != null) {
    certificate.revoked = true;
    certificate.revokedAt = event.params.timestamp;
    certificate.save();

    // Update global stats
    let stats = getOrCreateStats();
    stats.totalRevoked = stats.totalRevoked.plus(BigInt.fromI32(1));
    stats.save();
  }
}
