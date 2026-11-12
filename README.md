# 🛡️ TraceBatik — Sistem Verifikasi Keaslian Batik Nusantara Berbasis Blockchain Lokal & Pengetahuan Lokal

Proyek dApp (Decentralized Application) Full-Stack produksi siap pakai untuk pelestarian warisan budaya takbenda Indonesia. Sistem ini mengombinasikan **Smart Contract Blockchain** dengan metodologi kurasi fisik berbasis **5 Indikator Pengetahuan Lokal (Local Indigenous Knowledge)** untuk membuktikan keaslian batik tulis dan cap nusantara serta melindunginya dari maraknya tekstil printing tiruan.

---

## 🏛️ Arsitektur Sistem & Tech Stack

- **Smart Contract & Blockchain**:
  - **Solidity (^0.8.20)**: Kontrak pintar `BatikRegistry.sol` dengan kontrol akses verifikator, struktur metadata produk terperinci, pencegahan manipulasi data, dan event logging.
  - **Hardhat**: Development environment untuk node blockchain lokal, kompilasi, testing unit otomatis, dan deployment.
  - **Ethers.js (v6)**: Interaksi Web3 antara frontend browser dan kontrak pintar di blockchain.
- **Frontend & Full-Stack**:
  - **Next.js 14 (App Router)**: Framework React full-stack performa tinggi dengan server/client component terstruktur.
  - **Tailwind CSS**: Desain UI modern bernuansa estetika budaya Nusantara (soga, indigo, batik gold) dipadukan dengan aksen modern Web3.
  - **`qrcode.react`**: Pembuatan label QR Code dinamis berkualitas tinggi yang dapat diunduh (PNG) dan dicetak.
  - **`html5-qrcode`**: Pemindai kamera QR code interaktif langsung dari peramban dengan dukungan unggah berkas gambar.
  - **`canvas-confetti`**: Animasi perayaan visual saat pengesahan sertifikat on-chain berhasil.

---

## 📂 Struktur Direktori Proyek

```text
TraceBatik/
├── contracts/
│   └── BatikRegistry.sol          # Smart Contract verifikasi batik & kontrol akses
├── scripts/
│   └── deploy.js                  # Script deploy otomatis & seeding data sampel awal
├── test/
│   └── BatikRegistry.test.js      # 11 Unit test otomatis (Chai & Hardhat Ethers)
├── src/
│   ├── app/
│   │   ├── layout.js              # Layout global dengan Navbar, Footer, & Metadata
│   │   ├── page.js                # Halaman publik (Konsumen): Pemindai QR & Sertifikat
│   │   ├── globals.css            # Styling Tailwind & motif ornamen batik
│   │   ├── artisan/
│   │   │   └── page.js            # Dashboard Pengrajin (Registrasi, Minting & Label QR)
│   │   └── verifier/
│   │       └── page.js            # Dashboard Verifikator Komunitas (Checklist 5 Indikator & Sign-off)
│   ├── components/
│   │   ├── Navbar.js              # Navigasi responsif & manajemen koneksi wallet Web3
│   │   ├── Footer.js              # Informasi proyek praktikum & alamat smart contract
│   │   ├── QRScannerModal.js      # Modal pemindai QR kamera & pengunggah berkas
│   │   ├── AuthenticityCertificate.js # Tampilan sertifikat keaslian & jejak rantai pasok
│   │   └── DevAccountsModal.js    # Modal bantuan akun pengujian Hardhat untuk evaluator
│   ├── contracts/
│   │   ├── BatikRegistry.json     # ABI Smart Contract hasil kompilasi
│   │   └── contract-address.json  # Alamat kontrak hasil deploy di jaringan lokal
│   └── lib/
│       └── web3.js                # Helper inisialisasi Ethers.js, RPC provider, & akun demo
├── hardhat.config.js              # Konfigurasi Hardhat (solidity 0.8.20, optimizer, viaIR)
├── package.json                   # Script eksekusi dan dependensi
└── README.md                      # Dokumentasi komprehensif
```

---

## 🔍 5 Indikator Pengetahuan Lokal (Indigenous Knowledge)

Sebelum verifikator menandatangani persetujuan di blockchain, produk fisik diuji berdasarkan 5 parameter kearifan lokal:

1. **Uji Ketembusan Lilin Malam (*Wax Penetration*)**: Memastikan lilin malam menembus sempurna ke kedua sisi kain (ciri pembeda mutlak batik tulis/cap dari tekstil printing satu sisi).
2. **Karakteristik Goresan Canting (*Canting Line Fluidity*)**: Memeriksa keluwesan garis goresan tangan canting tembaga tanpa cacat cetak piksel mesin.
3. **Uji Aroma Lilin & Pelorotan (*Traditional Wax Aroma*)**: Mengidentifikasi aroma lilin lebah liar (*kote*), gondorukem pinus, dan damar batu dari proses pelorotan air mendidih.
4. **Kesesuaian Filosofi & Motif Pakem**: Menelaah makna ragam hias motif lokal terhadap pakem kebudayaan daerah asalnya (misal: Parang Mataram, Megamendung Cirebon).
5. **Kualitas Serat Bahan & Pewarnaan Alami**: Pengujian daya tahan serat alami (katun mori primissima/sutra ATBM) serta fiksasi pewarna tradisional.

---

## 🚀 Panduan Menjalankan Proyek (Langkah Demi Langkah)

Pastikan perangkat Anda telah terpasang **Node.js (>= 18)** dan ekstensi **MetaMask** pada browser.

### 1. Instalasi Dependensi
Buka terminal pada direktori proyek, lalu jalankan:
```bash
npm install
```

### 2. Menjalankan Node Blockchain Lokal (Terminal 1)
Jalankan node lokal Hardhat yang menyediakan 20 akun pengujian dengan saldo 10.000 ETH:
```bash
npm run node
```
*Biarkan terminal ini tetap berjalan di latar belakang.* Node akan aktif di `http://127.0.0.1:8545` (Chain ID: `31337`).

### 3. Melakukan Deploy Smart Contract & Data Awal (Terminal 2)
Pada terminal baru, jalankan script deploy:
```bash
npm run deploy:local
```
Script ini akan:
- Mengompilasi dan men-deploy `BatikRegistry.sol`.
- Secara otomatis mengekspor alamat kontrak ke `src/contracts/contract-address.json` dan ABI ke `src/contracts/BatikRegistry.json`.
- Mendaftarkan 3 data sampel batik nusantara awal (1 Terverifikasi, 2 Pending).

### 4. Menjalankan Server Frontend Next.js (Terminal 2)
Jalankan development server Next.js:
```bash
npm run dev
```
Buka browser dan akses: **`http://localhost:3000`**

---

## 🦊 Konfigurasi MetaMask untuk Pengujian

### 1. Tambahkan Jaringan Hardhat Localhost
Jika belum otomatis ditambahkan melalui tombol di Navbar, tambahkan jaringan secara manual di MetaMask:
- **Network Name**: Hardhat Localhost
- **RPC URL**: `http://127.0.0.1:8545`
- **Chain ID**: `31337`
- **Currency Symbol**: `ETH`

### 2. Akun Demo untuk Evaluasi Praktikum

| Peran | Alamat Akun | Private Key (Import ke MetaMask) | Catatan Hak Akses |
|---|---|---|---|
| **Verifikator / Deployer (Akun #0)** | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` | `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80` | **Memiliki hak akses digital sign-off** on-chain di dashboard `/verifier`. |
| **Pengrajin Sanggar (Akun #1)** | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` | `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d` | Digunakan untuk mendaftarkan karya baru di dashboard `/artisan`. |

> 💡 **Petunjuk Import**: Buka MetaMask &rarr; Klik menu Akun &rarr; *Add account* &rarr; *Import account* &rarr; Tempelkan salah satu Private Key di atas.

---

## 🧪 Skenario Pengujian Alur Kerja (Workflow Demo)

### Skenario 1: Konsumen Memeriksa Keaslian (`/`)
1. Akses halaman utama `http://localhost:3000`.
2. Klik tombol sampel cepat **#1 Parang Barong (Terverifikasi)**.
3. Halaman akan menampilkan **Sertifikat Keaslian Blockchain**, status "Terverifikasi Asli", 5 indikator pengetahuan lokal yang lolos uji, bukti wallet verifikator, dan jejak rantai pasok (*supply chain timeline*).
4. Klik tombol **Pindai QR** untuk mencoba pemindai kamera atau mengunggah gambar QR.

### Skenario 2: Pengrajin Mendaftarkan Karya Baru (`/artisan`)
1. Masuk ke halaman `http://localhost:3000/artisan`.
2. Hubungkan wallet menggunakan Akun Pengrajin (Akun #1).
3. Klik salah satu tombol preset (misal: **Solo** atau **Cirebon**) untuk pengisian instan data motif, sanggar, teknik canting, dan bahan kain.
4. Klik tombol **Daftarkan Karya Batik** dan konfirmasi transaksi di MetaMask.
5. Setelah blok terkonfirmasi, Product ID baru akan diterbitkan bersama label QR Code resolusi tinggi yang dapat diunduh (PNG) atau dicetak.

### Skenario 3: Verifikator Menguji & Menandatangani On-Chain (`/verifier`)
1. Alihkan akun MetaMask ke **Akun #0 (Deployer / Verifikator)**.
2. Buka `http://localhost:3000/verifier`.
3. Pada tab **Antrean Menunggu Kurasi**, temukan produk yang berstatus *Pending*.
4. Klik tombol **Uji & Sahkan** pada kartu produk.
5. Periksa checklist 5 Indikator Pengetahuan Lokal (atau klik *Pilih Semua*), lengkapi catatan verifikator, lalu klik **Tanda Tangani & Sahkan Produk**.
6. Konfirmasi transaksi di MetaMask. Efek selebrasi confetti akan muncul, status produk berubah menjadi **Terverifikasi**, dan sertifikat keaslian publik langsung aktif secara permanen!

---

## 🧪 Menjalankan Unit Testing Otomatis

Untuk memastikan integritas logika bisnis kontrak pintar (kontrol akses, pendaftaran, verifikasi ganda, getter data), jalankan test suite otomatis:

```bash
npm test
```

Hasil eksekusi 11 unit test:
```text
  BatikRegistry Smart Contract
    Deployment & Authorization
      ✔ Should set the deployer as owner and default verifier
      ✔ Should allow owner to authorize a new community verifier
      ✔ Should revert if non-owner tries to authorize a verifier
    Product Registration (Artisan)
      ✔ Should register a batik product successfully and emit event
      ✔ Should reject registration with empty motif or artisan name
    Verification & Sign-off (Local Knowledge Verification)
      ✔ Should allow authorized verifier to verify and sign product
      ✔ Should reject verification from unauthorized address
      ✔ Should prevent double-verification of the same product
    Queries & Filter Helpers
      ✔ Should return correct pending products
      ✔ Should return correct products by artisan
      ✔ Should return all products

  11 passing
```

---

## 📜 Lisensi & Atribusi Akademik
Proyek ini dikembangkan untuk keperluan praktikum & penelitian akademis:
**"Sistem Verifikasi Keaslian Produk Lokal (Batik) Berbasis Blockchain Lokal & Pengetahuan Lokal"**.
Dilisensikan di bawah lisensi MIT untuk mendorong pelestarian kebudayaan berbasis teknologi terbuka.
