import { ethers, upgrades } from "hardhat";

async function main() {
  console.log("🚀 Deploying CertificateRegistry (UUPS Proxy)...\n");

  const [deployer] = await ethers.getSigners();
  console.log("📋 Deployer address:", deployer.address);
  console.log(
    "💰 Deployer balance:",
    ethers.formatEther(await ethers.provider.getBalance(deployer.address)),
    "ETH\n"
  );

  // Deploy the UUPS proxy with the V1 implementation
  const CertificateRegistry = await ethers.getContractFactory(
    "CertificateRegistry"
  );

  const proxy = await upgrades.deployProxy(
    CertificateRegistry,
    [deployer.address], // initialize(address initialOwner)
    {
      initializer: "initialize",
      kind: "uups",
    }
  );

  await proxy.waitForDeployment();

  const proxyAddress = await proxy.getAddress();
  const implementationAddress =
    await upgrades.erc1967.getImplementationAddress(proxyAddress);

  console.log("✅ Deployment successful!\n");
  console.log("📍 Proxy address:          ", proxyAddress);
  console.log("📍 Implementation address: ", implementationAddress);
  console.log(
    "📍 Version:                ",
    await proxy.version()
  );

  console.log("\n🔗 View on Etherscan:");
  console.log(`   https://sepolia.etherscan.io/address/${proxyAddress}`);

  console.log("\n📝 Next steps:");
  console.log("   1. Copy the proxy address to your .env file as NEXT_PUBLIC_CONTRACT_ADDRESS");
  console.log("   2. Verify the contract: npx hardhat verify --network sepolia", implementationAddress);
  console.log("   3. Copy the ABI from artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
