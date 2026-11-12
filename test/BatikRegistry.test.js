import { expect } from "chai";
import hre from "hardhat";

const { ethers } = hre;

describe("BatikRegistry Smart Contract", function () {
  let BatikRegistry;
  let batikRegistry;
  let owner, verifier1, artisan1, unauthorizedUser;

  beforeEach(async function () {
    [owner, verifier1, artisan1, unauthorizedUser] = await ethers.getSigners();

    BatikRegistry = await ethers.getContractFactory("BatikRegistry");
    batikRegistry = await BatikRegistry.deploy();
    await batikRegistry.waitForDeployment();
  });

  describe("Deployment & Authorization", function () {
    it("Should set the deployer as owner and default verifier", async function () {
      expect(await batikRegistry.owner()).to.equal(owner.address);
      expect(await batikRegistry.isVerifier(owner.address)).to.be.true;
    });

    it("Should allow owner to authorize a new community verifier", async function () {
      await batikRegistry.setVerifierAuthorization(verifier1.address, true);
      expect(await batikRegistry.isVerifier(verifier1.address)).to.be.true;
    });

    it("Should revert if non-owner tries to authorize a verifier", async function () {
      await expect(
        batikRegistry.connect(unauthorizedUser).setVerifierAuthorization(verifier1.address, true)
      ).to.be.revertedWith("Hanya pemilik kontrak yang memiliki akses.");
    });
  });

  describe("Product Registration (Artisan)", function () {
    it("Should register a batik product successfully and emit event", async function () {
      const tx = await batikRegistry.connect(artisan1).registerProduct(
        "Batik Parang Rusak Barong",
        "Sanggar Batik Giriloyo",
        "Bantul, D.I. Yogyakarta",
        "Batik Tulis Halus",
        "Katun Primissima Bendera",
        "Dibuat dengan canting tembaga nomor 1, lilin malam kote alami, fiksasi warna tunjung"
      );

      await tx.wait();
      expect(await batikRegistry.getTotalProducts()).to.equal(1);

      const product = await batikRegistry.getProduct(1);
      expect(product.productId).to.equal(1);
      expect(product.motifName).to.equal("Batik Parang Rusak Barong");
      expect(product.artisanName).to.equal("Sanggar Batik Giriloyo");
      expect(product.craftType).to.equal("Batik Tulis Halus");
      expect(product.isVerified).to.be.false;
      expect(product.artisanAddress).to.equal(artisan1.address);
    });

    it("Should reject registration with empty motif or artisan name", async function () {
      await expect(
        batikRegistry.connect(artisan1).registerProduct(
          "",
          "Sanggar",
          "Yogya",
          "Tulis",
          "Katun",
          "Catatan"
        )
      ).to.be.revertedWith("Nama motif tidak boleh kosong.");
    });
  });

  describe("Verification & Sign-off (Local Knowledge Verification)", function () {
    beforeEach(async function () {
      // Authorize verifier1
      await batikRegistry.setVerifierAuthorization(verifier1.address, true);

      // Artisan registers product #1
      await batikRegistry.connect(artisan1).registerProduct(
        "Batik Megamendung Klasik",
        "Sanggar Trusmi Jaya",
        "Cirebon, Jawa Barat",
        "Batik Tulis",
        "Sutra Alam ATBM",
        "Teknik gradasi 7 tingkat warna khas Keraton Cirebon"
      );
    });

    it("Should allow authorized verifier to verify and sign product", async function () {
      const notes = "Lolos 5 uji pengetahuan lokal: Uji tembus lilin malam 100%, goresan canting luwes alami, aroma lilin tawon murni.";

      await expect(batikRegistry.connect(verifier1).verifyAndSignProduct(1, notes))
        .to.emit(batikRegistry, "ProductVerified")
        .withArgs(1, verifier1.address, notes, (val) => val > 0);

      const product = await batikRegistry.getProduct(1);
      expect(product.isVerified).to.be.true;
      expect(product.verifierAddress).to.equal(verifier1.address);
      expect(product.verificationNotes).to.equal(notes);
      expect(product.verificationTimestamp).to.be.greaterThan(0);
    });

    it("Should reject verification from unauthorized address", async function () {
      await expect(
        batikRegistry.connect(unauthorizedUser).verifyAndSignProduct(1, "Catatan palsu")
      ).to.be.revertedWith(
        "Akses ditolak: Hanya Verifikator/Komunitas berwenang yang dapat memverifikasi."
      );
    });

    it("Should prevent double-verification of the same product", async function () {
      await batikRegistry.connect(verifier1).verifyAndSignProduct(1, "Verifikasi pertama");

      await expect(
        batikRegistry.connect(verifier1).verifyAndSignProduct(1, "Verifikasi kedua")
      ).to.be.revertedWith("Produk ini sudah pernah diverifikasi sebelumnya.");
    });
  });

  describe("Queries & Filter Helpers", function () {
    beforeEach(async function () {
      await batikRegistry.setVerifierAuthorization(verifier1.address, true);

      // Product 1
      await batikRegistry.connect(artisan1).registerProduct(
        "Batik Kawung Mataram",
        "Sanggar Giriloyo",
        "Yogyakarta",
        "Batik Tulis",
        "Katun Primissima",
        "Lilin malam kote"
      );

      // Product 2
      await batikRegistry.connect(owner).registerProduct(
        "Batik Pekalongan Buketan",
        "Batik Oey Soe Tjoen",
        "Pekalongan",
        "Batik Tulis Halus",
        "Sutra Halus",
        "Pewarna alami indigofera & tingi"
      );

      // Verify Product 1 only
      await batikRegistry.connect(verifier1).verifyAndSignProduct(1, "Lolos uji pakem kawung");
    });

    it("Should return correct pending products", async function () {
      const pending = await batikRegistry.getPendingProducts();
      expect(pending.length).to.equal(1);
      expect(pending[0].productId).to.equal(2);
      expect(pending[0].motifName).to.equal("Batik Pekalongan Buketan");
    });

    it("Should return correct products by artisan", async function () {
      const artisanProducts = await batikRegistry.getProductsByArtisan(artisan1.address);
      expect(artisanProducts.length).to.equal(1);
      expect(artisanProducts[0].productId).to.equal(1);
    });

    it("Should return all products", async function () {
      const all = await batikRegistry.getAllProducts();
      expect(all.length).to.equal(2);
    });
  });
});
