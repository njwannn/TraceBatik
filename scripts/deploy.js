import hre from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("=================================================");
  console.log("🚀 Memulai proses deploy smart contract BatikRegistry...");
  console.log("=================================================");

  const { ethers } = hre;
  const [deployer] = await ethers.getSigners();
  console.log(`📡 Deployer Account: ${deployer.address}`);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`💰 Saldo Deployer: ${ethers.formatEther(balance)} ETH`);

  // Deploy Contract
  const BatikRegistry = await ethers.getContractFactory("BatikRegistry");
  const batikRegistry = await BatikRegistry.deploy();
  await batikRegistry.waitForDeployment();

  const contractAddress = await batikRegistry.getAddress();
  console.log(`✅ BatikRegistry berhasil di-deploy ke alamat: ${contractAddress}`);

  // Simpan artifacts & contract address ke frontend (src/contracts)
  const contractsDir = path.join(__dirname, "..", "src", "contracts");
  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }

  const addressData = {
    BatikRegistry: contractAddress,
    network: hre.network.name,
    chainId: hre.network.config.chainId || 31337,
    deployedAt: new Date().toISOString(),
    deployer: deployer.address,
  };

  fs.writeFileSync(
    path.join(contractsDir, "contract-address.json"),
    JSON.stringify(addressData, null, 2)
  );
  console.log(`📁 Contract address tersimpan di: src/contracts/contract-address.json`);

  // Salin ABI dari artifacts Hardhat
  const artifactPath = path.join(
    __dirname,
    "..",
    "artifacts",
    "contracts",
    "BatikRegistry.sol",
    "BatikRegistry.json"
  );

  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    fs.writeFileSync(
      path.join(contractsDir, "BatikRegistry.json"),
      JSON.stringify(artifact, null, 2)
    );
    console.log(`📁 ABI tersimpan di: src/contracts/BatikRegistry.json`);
  }

  // --- SEEDING DATA SAMPEL AWAL UNTUK DEMO & TESTING ---
  console.log("\n🌱 Mendaftarkan data sampel batik awal ke blockchain...");

  // Produk 1: Batik Parang Barong (Akan diverifikasi langsung)
  const tx1 = await batikRegistry.registerProduct(
    "Batik Parang Rusak Barong",
    "Sanggar Batik Giriloyo",
    "Bantul, D.I. Yogyakarta",
    "Batik Tulis Halus",
    "Katun Primissima Bendera",
    "Pola parang miring 45 derajat pakem Mataram. Menggunakan canting tembaga nomor 1, lilin malam kote & tawon lebah liar, pewarna alami soga jawa & kayu tingi."
  );
  await tx1.wait();
  console.log("   [1] Batik Parang Rusak Barong terdaftar (ID: #1)");

  // Verifikasi Produk 1 oleh Deployer (selaku verifikator awal)
  const txVerify = await batikRegistry.verifyAndSignProduct(
    1,
    "Lolos 5 Uji Pengetahuan Lokal: Tembus malam 100% kedua sisi kain, goresan luwes canting khas Giriloyo tanpa cacat cetak, aroma lilin malam tawon alami, dan fiksasi soga jawa murni."
  );
  await txVerify.wait();
  console.log("   [1] Batik #1 berhasil diverifikasi & ditandatangani on-chain!");

  // Produk 2: Batik Megamendung (Status Pending - siap diuji oleh penguji di dashboard Verifikator)
  const tx2 = await batikRegistry.registerProduct(
    "Batik Megamendung Klasik Keraton",
    "Sanggar Trusmi Jaya Mulya",
    "Cirebon, Jawa Barat",
    "Batik Tulis Halus",
    "Sutra Alam ATBM Cirebon",
    "Motif awan berlapis 7 gradasi khas Kesultanan Cirebon. Menggunakan lilin malam gondorukem dan damar batu pilihan, teknik pencantingan gradasi wadasan."
  );
  await tx2.wait();
  console.log("   [2] Batik Megamendung Klasik terdaftar (ID: #2) [Status: PENDING]");

  // Produk 3: Batik Pekalongan Buketan (Status Pending)
  const tx3 = await batikRegistry.registerProduct(
    "Batik Pekalongan Buketan Kumpeni",
    "Batik Oey Soe Tjoen Heritage",
    "Kedungwuni, Pekalongan",
    "Batik Tulis Halus Pesisir",
    "Katun Mori Primissima Super",
    "Motif buketan flora Eropa-Pesisir dengan teknik cecek titik halus rapat. Lilin malam dingin untuk detail ornamen rumit, pewarna indigofera."
  );
  await tx3.wait();
  console.log("   [3] Batik Pekalongan Buketan terdaftar (ID: #3) [Status: PENDING]");

  console.log("\n=================================================");
  console.log("🎉 DEPLOYMENT & SEEDING SELESAI!");
  console.log(`📌 Contract Address: ${contractAddress}`);
  console.log(`📋 Total Sampel Produk: 3 (1 Terverifikasi, 2 Menunggu Verifikasi)`);
  console.log("=================================================\n");
}

main().catch((error) => {
  console.error("❌ Terjadi kesalahan saat deploy:", error);
  process.exitCode = 1;
});
