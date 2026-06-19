// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";

/**
 * @title CertificateRegistry
 * @author Decentralized Certificate System
 * @notice A fully decentralized, upgradeable certificate issuance and verification system.
 * @dev Uses UUPS proxy pattern for upgradeability. Certificate files and metadata
 *      are stored on IPFS, with content hashes recorded on-chain for tamper-proof verification.
 *
 *      Architecture:
 *      - Issuer (contract owner) issues certificates linking recipients to IPFS-stored documents
 *      - Anyone can verify certificate authenticity by querying on-chain records
 *      - Events are emitted for The Graph indexing
 *      - UUPS pattern allows logic upgrades while preserving all certificate data
 */
contract CertificateRegistry is
    Initializable,
    OwnableUpgradeable,
    UUPSUpgradeable
{
    // ============================================================
    //                          TYPES
    // ============================================================

    /// @notice Represents an on-chain certificate record
    struct Certificate {
        uint256 id;
        address issuer;
        address recipient;
        string ipfsHash;       // IPFS CID of the certificate file (PDF, image, etc.)
        string metadataHash;   // IPFS CID of the metadata JSON
        uint256 issuedAt;
        bool revoked;
    }

    // ============================================================
    //                       STATE VARIABLES
    // ============================================================

    /// @notice Auto-incrementing certificate ID counter
    uint256 private _nextCertId;

    /// @notice Mapping from certificate ID to Certificate struct
    mapping(uint256 => Certificate) private _certificates;

    /// @notice Mapping from recipient address to their certificate IDs
    mapping(address => uint256[]) private _recipientCertificates;

    /// @notice Total number of certificates issued (including revoked)
    uint256 public totalCertificates;

    // ============================================================
    //                          EVENTS
    // ============================================================

    /// @notice Emitted when a new certificate is issued
    /// @param id The unique certificate ID
    /// @param issuer The address that issued the certificate
    /// @param recipient The address receiving the certificate
    /// @param ipfsHash IPFS CID of the certificate file
    /// @param metadataHash IPFS CID of the metadata JSON
    /// @param timestamp Block timestamp when the certificate was issued
    event CertificateIssued(
        uint256 indexed id,
        address indexed issuer,
        address indexed recipient,
        string ipfsHash,
        string metadataHash,
        uint256 timestamp
    );

    /// @notice Emitted when a certificate is revoked
    /// @param id The certificate ID that was revoked
    /// @param revoker The address that revoked the certificate
    /// @param timestamp Block timestamp when the certificate was revoked
    event CertificateRevoked(
        uint256 indexed id,
        address indexed revoker,
        uint256 timestamp
    );

    // ============================================================
    //                         ERRORS
    // ============================================================

    /// @notice Thrown when a zero address is provided where a valid address is required
    error InvalidRecipient();

    /// @notice Thrown when an empty IPFS hash is provided
    error EmptyIPFSHash();

    /// @notice Thrown when an empty metadata hash is provided
    error EmptyMetadataHash();

    /// @notice Thrown when querying a certificate ID that doesn't exist
    error CertificateNotFound();

    /// @notice Thrown when trying to revoke an already-revoked certificate
    error AlreadyRevoked();

    // ============================================================
    //                       INITIALIZER
    // ============================================================

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    /// @notice Initializes the contract (replaces constructor for UUPS pattern)
    /// @param initialOwner The address that will own the contract and can issue certificates
    function initialize(address initialOwner) public initializer {
        __Ownable_init(initialOwner);

        _nextCertId = 1;
        totalCertificates = 0;
    }

    // ============================================================
    //                    CORE FUNCTIONS
    // ============================================================

    /// @notice Issues a new certificate to a recipient
    /// @dev Only callable by the contract owner. Stores IPFS hashes on-chain for verification.
    /// @param recipient The address receiving the certificate
    /// @param ipfsHash The IPFS CID of the certificate file
    /// @param metadataHash The IPFS CID of the metadata JSON
    /// @return certId The unique ID of the newly issued certificate
    function issueCertificate(
        address recipient,
        string calldata ipfsHash,
        string calldata metadataHash
    ) external onlyOwner returns (uint256 certId) {
        if (recipient == address(0)) revert InvalidRecipient();
        if (bytes(ipfsHash).length == 0) revert EmptyIPFSHash();
        if (bytes(metadataHash).length == 0) revert EmptyMetadataHash();

        certId = _nextCertId++;

        _certificates[certId] = Certificate({
            id: certId,
            issuer: msg.sender,
            recipient: recipient,
            ipfsHash: ipfsHash,
            metadataHash: metadataHash,
            issuedAt: block.timestamp,
            revoked: false
        });

        _recipientCertificates[recipient].push(certId);
        totalCertificates++;

        emit CertificateIssued(
            certId,
            msg.sender,
            recipient,
            ipfsHash,
            metadataHash,
            block.timestamp
        );
    }

    /// @notice Revokes a previously issued certificate
    /// @dev Only callable by the contract owner. Marks the certificate as revoked.
    /// @param certId The ID of the certificate to revoke
    function revokeCertificate(uint256 certId) external onlyOwner {
        Certificate storage cert = _certificates[certId];
        if (cert.issuedAt == 0) revert CertificateNotFound();
        if (cert.revoked) revert AlreadyRevoked();

        cert.revoked = true;

        emit CertificateRevoked(certId, msg.sender, block.timestamp);
    }

    // ============================================================
    //                     VIEW FUNCTIONS
    // ============================================================

    /// @notice Verifies and retrieves a certificate's details
    /// @param certId The ID of the certificate to verify
    /// @return certificate The full certificate record
    function verifyCertificate(
        uint256 certId
    ) external view returns (Certificate memory certificate) {
        Certificate memory cert = _certificates[certId];
        if (cert.issuedAt == 0) revert CertificateNotFound();
        return cert;
    }

    /// @notice Returns all certificate IDs belonging to a recipient
    /// @param recipient The address to query certificates for
    /// @return certIds Array of certificate IDs
    function getCertificatesByRecipient(
        address recipient
    ) external view returns (uint256[] memory certIds) {
        return _recipientCertificates[recipient];
    }

    /// @notice Returns the next certificate ID that will be assigned
    /// @return The next certificate ID
    function getNextCertId() external view returns (uint256) {
        return _nextCertId;
    }

    /// @notice Returns the contract version string
    /// @return Version string
    function version() external pure virtual returns (string memory) {
        return "1.0.0";
    }

    // ============================================================
    //                   UPGRADE AUTHORIZATION
    // ============================================================

    /// @notice Authorizes contract upgrades (UUPS pattern)
    /// @dev Only the contract owner can authorize upgrades
    /// @param newImplementation Address of the new implementation contract
    function _authorizeUpgrade(
        address newImplementation
    ) internal override onlyOwner {}
}
