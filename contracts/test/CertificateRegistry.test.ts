import { expect } from "chai";
import { ethers, upgrades } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { CertificateRegistry, CertificateRegistryV2 } from "../typechain-types";

describe("CertificateRegistry", function () {
  // ============================================================
  //                      FIXTURES
  // ============================================================

  async function deployFixture() {
    const [owner, recipient, unauthorized, anotherRecipient] =
      await ethers.getSigners();

    const CertificateRegistry = await ethers.getContractFactory(
      "CertificateRegistry"
    );

    const proxy = (await upgrades.deployProxy(
      CertificateRegistry,
      [owner.address],
      {
        initializer: "initialize",
        kind: "uups",
      }
    )) as unknown as CertificateRegistry;

    await proxy.waitForDeployment();

    const sampleIPFSHash = "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG";
    const sampleMetadataHash =
      "QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P34isapyhCxX";

    return {
      proxy,
      owner,
      recipient,
      unauthorized,
      anotherRecipient,
      sampleIPFSHash,
      sampleMetadataHash,
    };
  }

  // ============================================================
  //                   DEPLOYMENT TESTS
  // ============================================================

  describe("Deployment & Initialization", function () {
    it("should set the correct owner", async function () {
      const { proxy, owner } = await loadFixture(deployFixture);
      expect(await proxy.owner()).to.equal(owner.address);
    });

    it("should start with zero total certificates", async function () {
      const { proxy } = await loadFixture(deployFixture);
      expect(await proxy.totalCertificates()).to.equal(0);
    });

    it("should start with next cert ID = 1", async function () {
      const { proxy } = await loadFixture(deployFixture);
      expect(await proxy.getNextCertId()).to.equal(1);
    });

    it("should return version 1.0.0", async function () {
      const { proxy } = await loadFixture(deployFixture);
      expect(await proxy.version()).to.equal("1.0.0");
    });

    it("should prevent double initialization", async function () {
      const { proxy, owner } = await loadFixture(deployFixture);
      await expect(
        proxy.initialize(owner.address)
      ).to.be.revertedWithCustomError(proxy, "InvalidInitialization");
    });
  });

  // ============================================================
  //                CERTIFICATE ISSUANCE TESTS
  // ============================================================

  describe("Certificate Issuance", function () {
    it("should issue a certificate successfully", async function () {
      const { proxy, owner, recipient, sampleIPFSHash, sampleMetadataHash } =
        await loadFixture(deployFixture);

      const tx = await proxy.issueCertificate(
        recipient.address,
        sampleIPFSHash,
        sampleMetadataHash
      );

      const receipt = await tx.wait();

      // Verify state changes
      expect(await proxy.totalCertificates()).to.equal(1);
      expect(await proxy.getNextCertId()).to.equal(2);

      // Verify certificate data
      const cert = await proxy.verifyCertificate(1);
      expect(cert.id).to.equal(1);
      expect(cert.issuer).to.equal(owner.address);
      expect(cert.recipient).to.equal(recipient.address);
      expect(cert.ipfsHash).to.equal(sampleIPFSHash);
      expect(cert.metadataHash).to.equal(sampleMetadataHash);
      expect(cert.revoked).to.equal(false);
    });

    it("should emit CertificateIssued event", async function () {
      const { proxy, owner, recipient, sampleIPFSHash, sampleMetadataHash } =
        await loadFixture(deployFixture);

      await expect(
        proxy.issueCertificate(
          recipient.address,
          sampleIPFSHash,
          sampleMetadataHash
        )
      )
        .to.emit(proxy, "CertificateIssued")
        .withArgs(
          1,
          owner.address,
          recipient.address,
          sampleIPFSHash,
          sampleMetadataHash,
          (value: bigint) => value > 0n // timestamp is non-zero
        );
    });

    it("should track recipient certificates", async function () {
      const { proxy, recipient, sampleIPFSHash, sampleMetadataHash } =
        await loadFixture(deployFixture);

      await proxy.issueCertificate(
        recipient.address,
        sampleIPFSHash,
        sampleMetadataHash
      );
      await proxy.issueCertificate(
        recipient.address,
        sampleIPFSHash,
        sampleMetadataHash
      );

      const certIds = await proxy.getCertificatesByRecipient(
        recipient.address
      );
      expect(certIds.length).to.equal(2);
      expect(certIds[0]).to.equal(1);
      expect(certIds[1]).to.equal(2);
    });

    it("should reject issuance from non-owner", async function () {
      const {
        proxy,
        unauthorized,
        recipient,
        sampleIPFSHash,
        sampleMetadataHash,
      } = await loadFixture(deployFixture);

      await expect(
        proxy
          .connect(unauthorized)
          .issueCertificate(
            recipient.address,
            sampleIPFSHash,
            sampleMetadataHash
          )
      ).to.be.revertedWithCustomError(proxy, "OwnableUnauthorizedAccount");
    });

    it("should reject zero address recipient", async function () {
      const { proxy, sampleIPFSHash, sampleMetadataHash } =
        await loadFixture(deployFixture);

      await expect(
        proxy.issueCertificate(
          ethers.ZeroAddress,
          sampleIPFSHash,
          sampleMetadataHash
        )
      ).to.be.revertedWithCustomError(proxy, "InvalidRecipient");
    });

    it("should reject empty IPFS hash", async function () {
      const { proxy, recipient, sampleMetadataHash } =
        await loadFixture(deployFixture);

      await expect(
        proxy.issueCertificate(recipient.address, "", sampleMetadataHash)
      ).to.be.revertedWithCustomError(proxy, "EmptyIPFSHash");
    });

    it("should reject empty metadata hash", async function () {
      const { proxy, recipient, sampleIPFSHash } =
        await loadFixture(deployFixture);

      await expect(
        proxy.issueCertificate(recipient.address, sampleIPFSHash, "")
      ).to.be.revertedWithCustomError(proxy, "EmptyMetadataHash");
    });
  });

  // ============================================================
  //               CERTIFICATE VERIFICATION TESTS
  // ============================================================

  describe("Certificate Verification", function () {
    it("should return full certificate details", async function () {
      const { proxy, owner, recipient, sampleIPFSHash, sampleMetadataHash } =
        await loadFixture(deployFixture);

      await proxy.issueCertificate(
        recipient.address,
        sampleIPFSHash,
        sampleMetadataHash
      );

      const cert = await proxy.verifyCertificate(1);
      expect(cert.id).to.equal(1);
      expect(cert.issuer).to.equal(owner.address);
      expect(cert.recipient).to.equal(recipient.address);
      expect(cert.ipfsHash).to.equal(sampleIPFSHash);
      expect(cert.metadataHash).to.equal(sampleMetadataHash);
      expect(cert.issuedAt).to.be.greaterThan(0);
      expect(cert.revoked).to.equal(false);
    });

    it("should revert for non-existent certificate", async function () {
      const { proxy } = await loadFixture(deployFixture);

      await expect(proxy.verifyCertificate(999)).to.be.revertedWithCustomError(
        proxy,
        "CertificateNotFound"
      );
    });

    it("should be callable by anyone (public verification)", async function () {
      const {
        proxy,
        unauthorized,
        recipient,
        sampleIPFSHash,
        sampleMetadataHash,
      } = await loadFixture(deployFixture);

      await proxy.issueCertificate(
        recipient.address,
        sampleIPFSHash,
        sampleMetadataHash
      );

      // Non-owner can verify
      const cert = await proxy.connect(unauthorized).verifyCertificate(1);
      expect(cert.id).to.equal(1);
    });
  });

  // ============================================================
  //               CERTIFICATE REVOCATION TESTS
  // ============================================================

  describe("Certificate Revocation", function () {
    it("should revoke a certificate", async function () {
      const { proxy, recipient, sampleIPFSHash, sampleMetadataHash } =
        await loadFixture(deployFixture);

      await proxy.issueCertificate(
        recipient.address,
        sampleIPFSHash,
        sampleMetadataHash
      );
      await proxy.revokeCertificate(1);

      const cert = await proxy.verifyCertificate(1);
      expect(cert.revoked).to.equal(true);
    });

    it("should emit CertificateRevoked event", async function () {
      const { proxy, owner, recipient, sampleIPFSHash, sampleMetadataHash } =
        await loadFixture(deployFixture);

      await proxy.issueCertificate(
        recipient.address,
        sampleIPFSHash,
        sampleMetadataHash
      );

      await expect(proxy.revokeCertificate(1))
        .to.emit(proxy, "CertificateRevoked")
        .withArgs(
          1,
          owner.address,
          (value: bigint) => value > 0n
        );
    });

    it("should reject revocation from non-owner", async function () {
      const {
        proxy,
        unauthorized,
        recipient,
        sampleIPFSHash,
        sampleMetadataHash,
      } = await loadFixture(deployFixture);

      await proxy.issueCertificate(
        recipient.address,
        sampleIPFSHash,
        sampleMetadataHash
      );

      await expect(
        proxy.connect(unauthorized).revokeCertificate(1)
      ).to.be.revertedWithCustomError(proxy, "OwnableUnauthorizedAccount");
    });

    it("should reject revoking non-existent certificate", async function () {
      const { proxy } = await loadFixture(deployFixture);

      await expect(
        proxy.revokeCertificate(999)
      ).to.be.revertedWithCustomError(proxy, "CertificateNotFound");
    });

    it("should reject double revocation", async function () {
      const { proxy, recipient, sampleIPFSHash, sampleMetadataHash } =
        await loadFixture(deployFixture);

      await proxy.issueCertificate(
        recipient.address,
        sampleIPFSHash,
        sampleMetadataHash
      );
      await proxy.revokeCertificate(1);

      await expect(
        proxy.revokeCertificate(1)
      ).to.be.revertedWithCustomError(proxy, "AlreadyRevoked");
    });
  });

  // ============================================================
  //                   UPGRADE TESTS
  // ============================================================

  describe("UUPS Upgrade (V1 → V2)", function () {
    it("should upgrade to V2 and preserve state", async function () {
      const { proxy, owner, recipient, sampleIPFSHash, sampleMetadataHash } =
        await loadFixture(deployFixture);

      // Issue a certificate on V1
      await proxy.issueCertificate(
        recipient.address,
        sampleIPFSHash,
        sampleMetadataHash
      );

      expect(await proxy.version()).to.equal("1.0.0");

      // Upgrade to V2
      const CertificateRegistryV2 = await ethers.getContractFactory(
        "CertificateRegistryV2"
      );
      const upgraded = (await upgrades.upgradeProxy(
        await proxy.getAddress(),
        CertificateRegistryV2,
        { kind: "uups" }
      )) as unknown as CertificateRegistryV2;

      // Verify version changed
      expect(await upgraded.version()).to.equal("2.0.0");

      // Verify V1 state is preserved
      const cert = await upgraded.verifyCertificate(1);
      expect(cert.issuer).to.equal(owner.address);
      expect(cert.recipient).to.equal(recipient.address);
      expect(cert.ipfsHash).to.equal(sampleIPFSHash);
      expect(await upgraded.totalCertificates()).to.equal(1);
    });

    it("should support V2 features after upgrade", async function () {
      const { proxy, recipient, sampleIPFSHash, sampleMetadataHash } =
        await loadFixture(deployFixture);

      await proxy.issueCertificate(
        recipient.address,
        sampleIPFSHash,
        sampleMetadataHash
      );

      const CertificateRegistryV2 = await ethers.getContractFactory(
        "CertificateRegistryV2"
      );
      const upgraded = (await upgrades.upgradeProxy(
        await proxy.getAddress(),
        CertificateRegistryV2,
        { kind: "uups" }
      )) as unknown as CertificateRegistryV2;

      // Use V2-only feature: set description
      await upgraded.setCertificateDescription(1, "Excellence in Web3 Development");
      expect(await upgraded.getCertificateDescription(1)).to.equal(
        "Excellence in Web3 Development"
      );
    });

    it("should reject unauthorized upgrade", async function () {
      const { proxy, unauthorized } = await loadFixture(deployFixture);

      const CertificateRegistryV2 = await ethers.getContractFactory(
        "CertificateRegistryV2",
        unauthorized
      );

      await expect(
        upgrades.upgradeProxy(
          await proxy.getAddress(),
          CertificateRegistryV2,
          { kind: "uups" }
        )
      ).to.be.revertedWithCustomError(proxy, "OwnableUnauthorizedAccount");
    });
  });
});
