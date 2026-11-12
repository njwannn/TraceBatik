// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title BatikRegistry
 * @dev Smart Contract untuk Sistem Verifikasi Keaslian Produk Lokal (Batik)
 * Berbasis Blockchain Lokal & Pengetahuan Lokal (Local Indigenous Knowledge).
 */
contract BatikRegistry {
    // --- STRUKTUR DATA ---
    struct Product {
        uint256 productId;
        string motifName;               // Nama Motif (contoh: Parang Rusak, Megamendung)
        string artisanName;             // Nama Pengrajin / Sanggar
        string region;                  // Daerah Asal (contoh: Yogyakarta, Pekalongan, Cirebon)
        string craftType;               // Jenis Kerajinan (contoh: Batik Tulis, Batik Cap, Kombinasi)
        string material;                // Bahan Kain (contoh: Katun Primissima, Sutra ATBM)
        string localKnowledgeDetails;   // Catatan Pengetahuan Lokal (Teknik canting, jenis malam, pewarna)
        uint256 timestamp;              // Waktu registrasi produk
        bool isVerified;                // Status verifikasi keaslian
        address verifierAddress;        // Alamat wallet verifikator yang menandatangani
        address artisanAddress;         // Alamat wallet pengrajin yang mendaftarkan
        uint256 verificationTimestamp;  // Waktu verifikasi
        string verificationNotes;       // Catatan/hasil uji indikator pengetahuan lokal oleh verifikator
    }

    // --- STATE VARIABLES ---
    address public owner;
    uint256 private _productCounter;

    // Mapping productId => Data Produk
    mapping(uint256 => Product) private _products;

    // Mapping alamat yang memiliki hak akses verifikator / tetua adat / asosiasi batik
    mapping(address => bool) public authorizedVerifiers;

    // --- EVENTS ---
    event ProductRegistered(
        uint256 indexed productId,
        string motifName,
        string artisanName,
        address indexed artisanAddress,
        uint256 timestamp
    );

    event ProductVerified(
        uint256 indexed productId,
        address indexed verifierAddress,
        string verificationNotes,
        uint256 timestamp
    );

    event VerifierStatusUpdated(
        address indexed verifier,
        bool isAuthorized
    );

    // --- MODIFIERS ---
    modifier onlyOwner() {
        require(msg.sender == owner, "Hanya pemilik kontrak yang memiliki akses.");
        _;
    }

    modifier onlyVerifier() {
        require(
            authorizedVerifiers[msg.sender] || msg.sender == owner,
            "Akses ditolak: Hanya Verifikator/Komunitas berwenang yang dapat memverifikasi."
        );
        _;
    }

    constructor() {
        owner = msg.sender;
        // Deployer secara default adalah verifikator berwenang
        authorizedVerifiers[msg.sender] = true;
        emit VerifierStatusUpdated(msg.sender, true);
    }

    // --- MANAJEMEN VERIFIKATOR ---
    /**
     * @notice Menambah atau mencabut hak akses verifikator (Ketua Paguyuban/Kurator Ahli)
     */
    function setVerifierAuthorization(address verifier, bool isAuthorized) external onlyOwner {
        require(verifier != address(0), "Alamat verifikator tidak valid.");
        authorizedVerifiers[verifier] = isAuthorized;
        emit VerifierStatusUpdated(verifier, isAuthorized);
    }

    /**
     * @notice Memeriksa apakah suatu alamat terdaftar sebagai verifikator berwenang
     */
    function isVerifier(address account) external view returns (bool) {
        return authorizedVerifiers[account] || account == owner;
    }

    // --- REGISTRASI PRODUK BATIK ---
    /**
     * @notice Mendaftarkan batik baru ke blockchain oleh pengrajin
     */
    function registerProduct(
        string calldata motifName,
        string calldata artisanName,
        string calldata region,
        string calldata craftType,
        string calldata material,
        string calldata localKnowledgeDetails
    ) external returns (uint256) {
        require(bytes(motifName).length > 0, "Nama motif tidak boleh kosong.");
        require(bytes(artisanName).length > 0, "Nama pengrajin tidak boleh kosong.");
        require(bytes(region).length > 0, "Daerah asal tidak boleh kosong.");

        _productCounter++;
        uint256 newId = _productCounter;

        Product storage prod = _products[newId];
        prod.productId = newId;
        prod.motifName = motifName;
        prod.artisanName = artisanName;
        prod.region = region;
        prod.craftType = craftType;
        prod.material = material;
        prod.localKnowledgeDetails = localKnowledgeDetails;
        prod.timestamp = block.timestamp;
        prod.isVerified = false;
        prod.verifierAddress = address(0);
        prod.artisanAddress = msg.sender;
        prod.verificationTimestamp = 0;
        prod.verificationNotes = "";

        emit ProductRegistered(newId, motifName, artisanName, msg.sender, block.timestamp);
        return newId;
    }

    // --- VERIFIKASI & DIGITAL SIGN-OFF ---
    /**
     * @notice Verifikator memeriksa fisik & pengetahuan lokal lalu menandatangani persetujuan on-chain
     * @param productId ID produk yang diverifikasi
     * @param verificationNotes Catatan indikator uji pengetahuan lokal (misal: uji tembus malam, uji aroma canting)
     */
    function verifyAndSignProduct(
        uint256 productId,
        string calldata verificationNotes
    ) external onlyVerifier {
        require(productId > 0 && productId <= _productCounter, "Produk tidak ditemukan.");
        Product storage prod = _products[productId];
        require(!prod.isVerified, "Produk ini sudah pernah diverifikasi sebelumnya.");
        require(bytes(verificationNotes).length > 0, "Catatan hasil verifikasi pengetahuan lokal harus diisi.");

        prod.isVerified = true;
        prod.verifierAddress = msg.sender;
        prod.verificationTimestamp = block.timestamp;
        prod.verificationNotes = verificationNotes;

        emit ProductVerified(productId, msg.sender, verificationNotes, block.timestamp);
    }

    // --- QUERY / GETTER FUNCTIONS ---
    /**
     * @notice Mengambil data lengkap produk berdasarkan ID
     */
    function getProduct(uint256 productId) external view returns (Product memory) {
        require(productId > 0 && productId <= _productCounter, "Produk tidak ditemukan.");
        return _products[productId];
    }

    /**
     * @notice Mendapatkan total jumlah produk yang terdaftar
     */
    function getTotalProducts() external view returns (uint256) {
        return _productCounter;
    }

    /**
     * @notice Mengambil seluruh daftar produk batik di blockchain
     */
    function getAllProducts() external view returns (Product[] memory) {
        uint256 total = _productCounter;
        Product[] memory items = new Product[](total);
        for (uint256 i = 1; i <= total; i++) {
            items[i - 1] = _products[i];
        }
        return items;
    }

    /**
     * @notice Mengambil daftar produk yang masih menunggu verifikasi (antrean kurator)
     */
    function getPendingProducts() external view returns (Product[] memory) {
        uint256 total = _productCounter;
        uint256 pendingCount = 0;

        for (uint256 i = 1; i <= total; i++) {
            if (!_products[i].isVerified) {
                pendingCount++;
            }
        }

        Product[] memory pendingItems = new Product[](pendingCount);
        uint256 currentIndex = 0;
        for (uint256 i = 1; i <= total; i++) {
            if (!_products[i].isVerified) {
                pendingItems[currentIndex] = _products[i];
                currentIndex++;
            }
        }

        return pendingItems;
    }

    /**
     * @notice Mengambil daftar produk yang didaftarkan oleh pengrajin tertentu
     */
    function getProductsByArtisan(address artisan) external view returns (Product[] memory) {
        uint256 total = _productCounter;
        uint256 count = 0;

        for (uint256 i = 1; i <= total; i++) {
            if (_products[i].artisanAddress == artisan) {
                count++;
            }
        }

        Product[] memory artisanItems = new Product[](count);
        uint256 currentIndex = 0;
        for (uint256 i = 1; i <= total; i++) {
            if (_products[i].artisanAddress == artisan) {
                artisanItems[currentIndex] = _products[i];
                currentIndex++;
            }
        }

        return artisanItems;
    }
}
