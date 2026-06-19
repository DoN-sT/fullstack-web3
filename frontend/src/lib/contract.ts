// Contract ABI — extracted from Hardhat compilation artifacts
// Update this after deploying your contract

export const CONTRACT_ADDRESS =
  (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`) ||
  ("0x0000000000000000000000000000000000000000" as `0x${string}`);

export const CERTIFICATE_REGISTRY_ABI = [
  // === Read Functions ===
  {
    inputs: [{ name: "certId", type: "uint256" }],
    name: "verifyCertificate",
    outputs: [
      {
        components: [
          { name: "id", type: "uint256" },
          { name: "issuer", type: "address" },
          { name: "recipient", type: "address" },
          { name: "ipfsHash", type: "string" },
          { name: "metadataHash", type: "string" },
          { name: "issuedAt", type: "uint256" },
          { name: "revoked", type: "bool" },
        ],
        name: "certificate",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "recipient", type: "address" }],
    name: "getCertificatesByRecipient",
    outputs: [{ name: "certIds", type: "uint256[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalCertificates",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getNextCertId",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "version",
    outputs: [{ name: "", type: "string" }],
    stateMutability: "pure",
    type: "function",
  },
  {
    inputs: [],
    name: "owner",
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },

  // === Write Functions ===
  {
    inputs: [
      { name: "recipient", type: "address" },
      { name: "ipfsHash", type: "string" },
      { name: "metadataHash", type: "string" },
    ],
    name: "issueCertificate",
    outputs: [{ name: "certId", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "certId", type: "uint256" }],
    name: "revokeCertificate",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },

  // === Events ===
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "id", type: "uint256" },
      { indexed: true, name: "issuer", type: "address" },
      { indexed: true, name: "recipient", type: "address" },
      { indexed: false, name: "ipfsHash", type: "string" },
      { indexed: false, name: "metadataHash", type: "string" },
      { indexed: false, name: "timestamp", type: "uint256" },
    ],
    name: "CertificateIssued",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "id", type: "uint256" },
      { indexed: true, name: "revoker", type: "address" },
      { indexed: false, name: "timestamp", type: "uint256" },
    ],
    name: "CertificateRevoked",
    type: "event",
  },

  // === Errors ===
  { inputs: [], name: "InvalidRecipient", type: "error" },
  { inputs: [], name: "EmptyIPFSHash", type: "error" },
  { inputs: [], name: "EmptyMetadataHash", type: "error" },
  { inputs: [], name: "CertificateNotFound", type: "error" },
  { inputs: [], name: "AlreadyRevoked", type: "error" },
] as const;
