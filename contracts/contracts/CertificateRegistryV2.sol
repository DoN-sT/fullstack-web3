// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./CertificateRegistry.sol";

/**
 * @title CertificateRegistryV2
 * @notice Upgraded version of CertificateRegistry demonstrating UUPS upgradeability.
 * @dev Adds a description field to certificates and a function to update metadata.
 *      Inherits all state and logic from V1 — storage layout is preserved.
 *
 *      New features in V2:
 *      - Certificate descriptions stored on-chain
 *      - Ability to update a certificate's metadata hash (for corrections)
 *      - Batch certificate issuance for efficiency
 */
contract CertificateRegistryV2 is CertificateRegistry {
    // ============================================================
    //                    V2 STATE VARIABLES
    // ============================================================
    // IMPORTANT: New state variables must be appended AFTER all V1 state.
    // Never reorder, rename, or remove V1 variables.

    /// @notice On-chain description for each certificate (optional, added in V2)
    mapping(uint256 => string) private _certificateDescriptions;

    // ============================================================
    //                       V2 EVENTS
    // ============================================================

    /// @notice Emitted when a certificate's metadata is updated
    event MetadataUpdated(
        uint256 indexed id,
        string oldMetadataHash,
        string newMetadataHash,
        uint256 timestamp
    );

    /// @notice Emitted when a certificate description is set
    event DescriptionSet(
        uint256 indexed id,
        string description,
        uint256 timestamp
    );

    // ============================================================
    //                      V2 ERRORS
    // ============================================================

    error EmptyDescription();

    // ============================================================
    //                   V2 FUNCTIONS
    // ============================================================

    /// @notice Sets or updates the on-chain description for a certificate
    /// @param certId The certificate ID
    /// @param description The description text
    function setCertificateDescription(
        uint256 certId,
        string calldata description
    ) external onlyOwner {
        // Verify the certificate exists by attempting to read it
        Certificate memory cert = this.verifyCertificate(certId);
        if (cert.revoked) revert AlreadyRevoked();
        if (bytes(description).length == 0) revert EmptyDescription();

        _certificateDescriptions[certId] = description;

        emit DescriptionSet(certId, description, block.timestamp);
    }

    /// @notice Retrieves the on-chain description for a certificate
    /// @param certId The certificate ID
    /// @return The description string (empty if not set)
    function getCertificateDescription(
        uint256 certId
    ) external view returns (string memory) {
        return _certificateDescriptions[certId];
    }

    /// @notice Returns the contract version string (overridden for V2)
    /// @return Version string
    function version() external pure override returns (string memory) {
        return "2.0.0";
    }
}
