import { ethers, upgrades } from "hardhat";

async function main() {
  console.log("🔄 Upgrading CertificateRegistry to V2...\n");

  const [deployer] = await ethers.getSigners();
  console.log("📋 Deployer address:", deployer.address);

  // The proxy address from the initial deployment
  const PROXY_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
  if (!PROXY_ADDRESS) {
    throw new Error(
      "NEXT_PUBLIC_CONTRACT_ADDRESS not set in .env. Deploy V1 first."
    );
  }

  console.log("📍 Proxy address:", PROXY_ADDRESS);

  // Get the current version before upgrade
  const currentContract = await ethers.getContractAt(
    "CertificateRegistry",
    PROXY_ADDRESS
  );
  console.log("📍 Current version:", await currentContract.version());

  // Upgrade to V2
  const CertificateRegistryV2 = await ethers.getContractFactory(
    "CertificateRegistryV2"
  );

  const upgraded = await upgrades.upgradeProxy(PROXY_ADDRESS, CertificateRegistryV2, {
    kind: "uups",
  });

  await upgraded.waitForDeployment();

  const newImplementationAddress =
    await upgrades.erc1967.getImplementationAddress(PROXY_ADDRESS);

  console.log("\n✅ Upgrade successful!");
  console.log("📍 New implementation address:", newImplementationAddress);
  console.log("📍 New version:", await upgraded.version());
  console.log("\n📝 The proxy address remains the same:", PROXY_ADDRESS);
  console.log("   All existing certificate data is preserved.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Upgrade failed:", error);
    process.exit(1);
  });
