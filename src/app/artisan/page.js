"use client";

import React, { useState, useEffect, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ethers } from "ethers";
import QRLabelModal from "../../components/QRLabelModal";
import {
  getSignerContract,
  connectWallet,
  formatAddress,
  formatTimestamp,
  HARDHAT_CHAIN_ID,
  switchToHardhatNetwork,
  getReadOnlyContract,
  isContractDeployed,
  parseWeb3Error,
  CONTRACT_ADDRESS,
  CONTRACT_ABI,
} from "../../lib/web3";
import {
  Sparkles,
  PlusCircle,
  QrCode,
  Download,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  Wallet,
  Tag,
  MapPin,
  Layers,
  FileText,
  Printer,
  Copy,
  Check,
  X,
  Info,
  Globe,
} from "lucide-react";

export default function ArtisanPage() {
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [newlyRegisteredProduct, setNewlyRegisteredProduct] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [myProducts, setMyProducts] = useState([]);
  const [allRegisteredProducts, setAllRegisteredProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("my"); // "my" | "all"
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isContractActive, setIsContractActive] = useState(true);
  const [nonceTroubleshoot, setNonceTroubleshoot] = useState(null);
  const [qrProduct, setQrProduct] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    motifName: "",
    artisanName: "",
    region: "",
    craftType: "Batik Tulis Halus",
    material: "Katun Primissima",
    localKnowledgeDetails: "",
  });

  const qrRef = useRef(null);

  // Monitor Wallet Connection
  useEffect(() => {
    async function checkContract() {
      const deployed = await isContractDeployed();
      setIsContractActive(deployed);
    }
    checkContract();

    async function initWallet() {
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: "eth_accounts" });
          if (accounts && accounts.length > 0) {
            setAccount(accounts[0]);
            const currentChain = await window.ethereum.request({ method: "eth_chainId" });
            setChainId(parseInt(currentChain, 16));
            fetchArtisanProducts(accounts[0]);
          } else {
            fetchArtisanProducts("");
          }

          window.ethereum.on("accountsChanged", (accs) => {
            if (accs.length > 0) {
              setAccount(accs[0]);
              fetchArtisanProducts(accs[0]);
            } else {
              setAccount("");
              setMyProducts([]);
              fetchArtisanProducts("");
            }
          });

          window.ethereum.on("chainChanged", () => {
            window.location.reload();
          });
        } catch (e) {
          console.warn("Wallet init error:", e);
        }
      } else {
        fetchArtisanProducts("");
      }
    }
    initWallet();
  }, []);

  // Ambil daftar karya yang didaftarkan oleh wallet pengrajin ini & seluruh produk
  const fetchArtisanProducts = async (artisanAddr) => {
    setIsLoadingProducts(true);
    try {
      const deployed = await isContractDeployed();
      setIsContractActive(deployed);
      if (!deployed) {
        setMyProducts([]);
        setAllRegisteredProducts([]);
        return;
      }

      const contract = getReadOnlyContract();
      const allItems = await contract.getAllProducts();
      const reversedAll = [...allItems].reverse();
      setAllRegisteredProducts(reversedAll);

      if (artisanAddr) {
        const userItems = allItems.filter(
          (p) => p.artisanAddress && p.artisanAddress.toLowerCase() === artisanAddr.toLowerCase()
        );
        setMyProducts([...userItems].reverse());
      } else {
        setMyProducts([]);
      }
    } catch (e) {
      console.warn("Gagal mengambil produk pengrajin:", e);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Preset Pengisian Cepat untuk Pengujian Praktikum
  const applyPreset = (presetName) => {
    if (presetName === "jogja") {
      setFormData({
        motifName: "Batik Kawung Picis Mataram",
        artisanName: "Sanggar Seni Batik Giriloyo",
        region: "Bantul, D.I. Yogyakarta",
        craftType: "Batik Tulis Halus",
        material: "Katun Primissima Gamelan",
        localKnowledgeDetails:
          "Motif geometris 4 elips melambangkan empat arah mata angin (sedulur papat limo pancer). Dikerjakan dengan canting klowong nomor 2 dan lilin malam tawon alami, pewarnaan soga jawa.",
      });
    } else if (presetName === "solo") {
      setFormData({
        motifName: "Batik Sidomukti Magetan",
        artisanName: "Batik Danar Hadi Laweyan",
        region: "Surakarta (Solo), Jawa Tengah",
        craftType: "Batik Tulis",
        material: "Sutra ATBM Halus",
        localKnowledgeDetails:
          "Motif sakral upacara pernikahan adat Jawa, filosofi harapan kemakmuran dan kebahagiaan. Menggunakan malam tembokan kote dan fiksasi larutan tawas alami.",
      });
    } else if (presetName === "cirebon") {
      setFormData({
        motifName: "Batik Singa Barong Cirebon",
        artisanName: "Paguyuban Pengrajin Trusmi",
        region: "Cirebon, Jawa Barat",
        craftType: "Batik Tulis Halus Pesisir",
        material: "Katun Mori Primissima Bendera",
        localKnowledgeDetails:
          "Simbol akulturasi 4 kebudayaan (Kereta Singa Barong). Canting isen-isen cecek nomor 0, pewarna alami tingi dan daun tarum.",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setTxHash("");
    setNewlyRegisteredProduct(null);
    setNonceTroubleshoot(null);

    // Cek ketersediaan smart contract di node
    const deployed = await isContractDeployed();
    setIsContractActive(deployed);
    if (!deployed) {
      setErrorMsg(
        "Smart Contract belum ter-deploy di node Hardhat! Jalankan 'npm run deploy:local' di terminal kedua Anda, lalu segarkan halaman ini."
      );
      return;
    }

    if (!account) {
      try {
        const res = await connectWallet();
        setAccount(res.address);
        setChainId(res.chainId);
        if (!res.isCorrectNetwork) {
          await switchToHardhatNetwork();
          return;
        }
      } catch (err) {
        setErrorMsg("Silakan hubungkan MetaMask terlebih dahulu.");
        return;
      }
    }

    if (chainId !== HARDHAT_CHAIN_ID) {
      try {
        await switchToHardhatNetwork();
      } catch (err) {
        setErrorMsg("Jaringan harus diatur ke Hardhat Localhost (31337).");
        return;
      }
    }

    // Validasi Form
    if (!formData.motifName.trim() || !formData.artisanName.trim() || !formData.region.trim()) {
      setErrorMsg("Harap isi Nama Motif, Nama Pengrajin, dan Daerah Asal.");
      return;
    }

    setIsSubmitting(true);

    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const signer = await browserProvider.getSigner();
      const signerAddress = await signer.getAddress();
      setAccount(signerAddress);

      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      // Ambil pending nonce dari node Hardhat langsung untuk mencegah "Nonce too high"
      const currentNonce = await browserProvider.getTransactionCount(signerAddress, "pending");

      const tx = await contract.registerProduct(
        formData.motifName.trim(),
        formData.artisanName.trim(),
        formData.region.trim(),
        formData.craftType,
        formData.material.trim(),
        formData.localKnowledgeDetails.trim(),
        { nonce: currentNonce }
      );

      setTxHash(tx.hash);
      const receipt = await tx.wait();

      // Cari event ProductRegistered di log receipt
      let createdId = null;
      if (receipt && receipt.logs) {
        for (const log of receipt.logs) {
          try {
            const parsedLog = contract.interface.parseLog(log);
            if (parsedLog && parsedLog.name === "ProductRegistered") {
              createdId = Number(parsedLog.args.productId);
              break;
            }
          } catch {
            // Log bukan dari event ini
          }
        }
      }

      if (!createdId) {
        // Fallback: ambil total produk terbaru
        const count = await contract.getTotalProducts();
        createdId = Number(count);
      }

      const registeredData = {
        productId: createdId,
        motifName: formData.motifName,
        artisanName: formData.artisanName,
        region: formData.region,
        craftType: formData.craftType,
        material: formData.material,
        localKnowledgeDetails: formData.localKnowledgeDetails,
        txHash: tx.hash,
      };

      setNewlyRegisteredProduct(registeredData);
      setSuccessMsg(`Batik berhasil didaftarkan ke blockchain dengan Product ID: #${createdId}!`);

      // Refresh riwayat karya pengrajin secara langsung menggunakan alamat dompet penandatangan
      await fetchArtisanProducts(signerAddress);

      // Reset form
      setFormData({
        motifName: "",
        artisanName: "",
        region: "",
        craftType: "Batik Tulis Halus",
        material: "Katun Primissima",
        localKnowledgeDetails: "",
      });
    } catch (err) {
      console.error("Registrasi gagal:", err);
      const parsed = parseWeb3Error(err);
      if (parsed.type === "NONCE_MISMATCH") {
        setNonceTroubleshoot(parsed);
      }
      setErrorMsg(parsed.solution ? `${parsed.message} ${parsed.solution}` : parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Unduh QR Code sebagai file gambar PNG
  const downloadQRCode = () => {
    const svg = document.getElementById("artisan-qr-svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width + 80;
      canvas.height = img.height + 120;

      // Background putih
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Gambar QR di tengah
      ctx.drawImage(img, 40, 30);

      // Tambahkan teks label di bawah QR
      ctx.font = "bold 16px system-ui";
      ctx.fillStyle = "#1B2A4A";
      ctx.textAlign = "center";
      ctx.fillText(
        `TraceBatik • ID: #${newlyRegisteredProduct.productId}`,
        canvas.width / 2,
        img.height + 65
      );

      ctx.font = "12px system-ui";
      ctx.fillStyle = "#6B7280";
      ctx.fillText(
        newlyRegisteredProduct.motifName,
        canvas.width / 2,
        img.height + 90
      );

      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `QR-Batik-${newlyRegisteredProduct.productId}-${newlyRegisteredProduct.motifName.replace(/\s+/g, "_")}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = `data:image/svg+xml;base64,${window.btoa(unescape(encodeURIComponent(svgData)))}`;
  };

  const verificationUrl = newlyRegisteredProduct
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/?id=${newlyRegisteredProduct.productId}`
    : "";

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-12">
      {/* Header Dashboard */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-batik-200">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-batik-gold/15 text-batik-900 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-batik-gold" />
            <span>Portal Produsen & Pengrajin Sanggar</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-batik-900 tracking-tight">
            Registrasi Karya Batik Baru
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Daftarkan karya batik asli Anda ke ledger blockchain terdesentralisasi dan dapatkan label QR Code resmi.
          </p>
        </div>

        {/* Status Wallet */}
        {account ? (
          <div className="p-3 bg-white rounded-2xl border border-batik-200 text-xs shadow-xs">
            <span className="text-[10px] text-gray-400 uppercase font-bold block mb-0.5">
              Wallet Pengrajin:
            </span>
            <div className="flex items-center space-x-2 font-mono font-bold text-batik-900">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
              <span>{formatAddress(account)}</span>
            </div>
          </div>
        ) : (
          <button
            onClick={connectWallet}
            className="flex items-center space-x-2 px-4 py-2.5 bg-batik-900 text-white rounded-xl text-xs font-semibold hover:bg-batik-800 transition-colors shadow-sm"
          >
            <Wallet className="w-4 h-4 text-batik-gold" />
            <span>Hubungkan Dompet Pengrajin</span>
          </button>
        )}
      </div>

      {/* Alert Jika Smart Contract Belum Ter-deploy di Node */}
      {!isContractActive && (
        <div className="p-4 bg-rose-50 rounded-2xl border-2 border-rose-300 text-rose-900 shadow-sm animate-fadeIn">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-sm block mb-1">
                ⚠️ Smart Contract Belum Ter-deploy di Node Hardhat
              </span>
              <p className="text-gray-700 leading-relaxed mb-2">
                Node Hardhat baru saja di-restart sehingga seluruh smart contract harus di-deploy ulang ke blockchain. Silakan buka terminal kedua dan jalankan:
              </p>
              <div className="font-mono bg-white px-3 py-1.5 rounded-lg border border-rose-200 text-rose-950 font-bold inline-block">
                npm run deploy:local
              </div>
              <p className="text-[11px] text-gray-500 mt-2">
                Setelah skrip deploy selesai, klik tombol Segarkan di halaman ini.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Alert Solusi Nonce Mismatch */}
      {nonceTroubleshoot && (
        <div className="p-5 bg-amber-50 rounded-2xl border-2 border-amber-300 text-amber-900 shadow-md animate-fadeIn">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-amber-900">
                  {nonceTroubleshoot.title}
                </h4>
                <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                  {nonceTroubleshoot.message}
                </p>
                <div className="mt-3 p-3.5 bg-white/90 rounded-xl border border-amber-200 text-xs">
                  <span className="font-bold text-batik-900 block mb-1.5">
                    📌 Cara Mengatasi Nonce Mismatch di MetaMask (1 Menit):
                  </span>
                  <ol className="list-decimal list-inside space-y-1 text-gray-700 leading-relaxed">
                    <li>Buka ekstensi <b>MetaMask</b> di peramban Anda.</li>
                    <li>Klik menu Akun / Pengaturan (Settings) &rarr; pilih <b>Lanjutan (Advanced)</b>.</li>
                    <li>Klik tombol <b>"Bersihkan data tab aktivitas"</b> (*Clear activity tab data* / *Reset Account*).</li>
                    <li>Kembali ke halaman ini dan klik tombol <b>"Daftarkan Karya Batik"</b> lagi. Transaksi dijamin langsung berhasil!</li>
                  </ol>
                </div>
              </div>
            </div>
            <button
              onClick={() => setNonceTroubleshoot(null)}
              className="text-amber-600 hover:text-amber-900 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* HASIL REGISTRASI & KARTU QR CODE */}
      {newlyRegisteredProduct && (
        <section className="p-6 sm:p-8 bg-gradient-to-br from-batik-50 via-white to-batik-100 rounded-3xl border-2 border-batik-gold shadow-gold animate-fadeIn">
          <div className="flex items-center space-x-3 text-emerald-800 mb-4">
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-batik-900">
              Registrasi Sukses! Karya Batik Tercatat di Blockchain
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Informasi Produk Baru */}
            <div className="space-y-4 text-xs">
              <div className="p-4 bg-white rounded-2xl border border-batik-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-semibold">Product ID Blockchain:</span>
                  <span className="font-mono font-bold text-base text-batik-gold">
                    #{newlyRegisteredProduct.productId}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-semibold">Nama Motif:</span>
                  <span className="font-bold text-batik-900">{newlyRegisteredProduct.motifName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-semibold">Pengrajin / Sanggar:</span>
                  <span className="font-bold text-batik-900">{newlyRegisteredProduct.artisanName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-semibold">Daerah Asal:</span>
                  <span className="text-gray-800">{newlyRegisteredProduct.region}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-semibold">Teknik & Bahan:</span>
                  <span className="text-gray-800">
                    {newlyRegisteredProduct.craftType} ({newlyRegisteredProduct.material})
                  </span>
                </div>
                <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-gray-500 font-semibold">Status Awal:</span>
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-bold">
                    Menunggu Verifikasi Kurator
                  </span>
                </div>
              </div>

              {/* Tautan Verifikasi Konsumen */}
              <div>
                <span className="text-gray-500 block mb-1 font-semibold">
                  Tautan Verifikasi Keaslian Publik:
                </span>
                <div className="flex items-center space-x-2 bg-white p-2 rounded-xl border border-batik-200">
                  <input
                    type="text"
                    readOnly
                    value={verificationUrl}
                    className="flex-1 text-[11px] font-mono text-gray-600 bg-transparent focus:outline-none truncate"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(verificationUrl);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                    }}
                    className="p-1.5 text-batik-700 hover:text-batik-900 transition-colors"
                    title="Salin Tautan"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <a
                    href={verificationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 text-batik-700 hover:text-batik-900 transition-colors"
                    title="Buka Halaman"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Label QR Code Siap Unduh / Cetak */}
            <div className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl border border-batik-200 shadow-sm text-center">
              <div className="p-4 bg-white rounded-xl shadow-inner border border-gray-100" ref={qrRef}>
                <QRCodeSVG
                  id="artisan-qr-svg"
                  value={verificationUrl}
                  size={200}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <div className="mt-3">
                <span className="text-xs font-bold text-batik-900 block">
                  Label QR Code Verifikasi Produk
                </span>
                <span className="text-[11px] text-gray-500">
                  Cetak dan lampirkan pada tag kain batik Anda
                </span>
              </div>

              <div className="mt-4 flex items-center space-x-2">
                <button
                  onClick={downloadQRCode}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-batik-900 hover:bg-batik-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
                >
                  <Download className="w-4 h-4 text-batik-gold" />
                  <span>Unduh Gambar QR (PNG)</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center space-x-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-medium transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Tag</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FORM REGISTRASI PRODUK */}
      <section className="bg-white rounded-3xl border border-batik-200 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-batik-900">
              Formulir Pendaftaran Kain Batik
            </h2>
            <p className="text-xs text-gray-500">
              Masukkan identitas karya dan catatan pengetahuan lokal pembuatannya
            </p>
          </div>

          {/* Preset Buttons untuk Kemudahan Uji Coba */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-gray-500 text-[11px] font-semibold mr-1">Isi Cepat Preset:</span>
            <button
              type="button"
              onClick={() => applyPreset("jogja")}
              className="px-2.5 py-1 rounded-lg bg-batik-50 text-batik-800 hover:bg-batik-100 border border-batik-200 text-[11px] font-medium transition-colors"
            >
              Yogyakarta
            </button>
            <button
              type="button"
              onClick={() => applyPreset("solo")}
              className="px-2.5 py-1 rounded-lg bg-batik-50 text-batik-800 hover:bg-batik-100 border border-batik-200 text-[11px] font-medium transition-colors"
            >
              Solo (Surakarta)
            </button>
            <button
              type="button"
              onClick={() => applyPreset("cirebon")}
              className="px-2.5 py-1 rounded-lg bg-batik-50 text-batik-800 hover:bg-batik-100 border border-batik-200 text-[11px] font-medium transition-colors"
            >
              Cirebon
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start space-x-3 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Kesalahan Transaksi</span>
              <span>{errorMsg}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Motif Name */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Nama Motif Batik <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Tag className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="motifName"
                  required
                  value={formData.motifName}
                  onChange={handleInputChange}
                  placeholder="Contoh: Batik Parang Rusak Barong"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-batik-500 focus:ring-1 focus:ring-batik-500 text-xs text-gray-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Artisan Name */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Nama Pengrajin / Sanggar <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Sparkles className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="artisanName"
                  required
                  value={formData.artisanName}
                  onChange={handleInputChange}
                  placeholder="Contoh: Sanggar Batik Giriloyo"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-batik-500 focus:ring-1 focus:ring-batik-500 text-xs text-gray-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Region / Origin */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Daerah Asal (Region) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="region"
                  required
                  value={formData.region}
                  onChange={handleInputChange}
                  placeholder="Contoh: Bantul, D.I. Yogyakarta"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-batik-500 focus:ring-1 focus:ring-batik-500 text-xs text-gray-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Craft Technique */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Teknik Kerajinan <span className="text-rose-500">*</span>
              </label>
              <select
                name="craftType"
                value={formData.craftType}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-batik-500 focus:ring-1 focus:ring-batik-500 text-xs text-gray-800 focus:outline-none bg-white"
              >
                <option value="Batik Tulis Halus">Batik Tulis Halus (Canting Tangan)</option>
                <option value="Batik Cap Tradisional">Batik Cap Tradisional (Canting Cap Tembaga)</option>
                <option value="Batik Kombinasi Tulis & Cap">Batik Kombinasi (Tulis & Cap)</option>
              </select>
            </div>

            {/* Material */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Bahan Dasar Kain <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Layers className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="material"
                  required
                  value={formData.material}
                  onChange={handleInputChange}
                  placeholder="Contoh: Katun Primissima Bendera / Sutra ATBM Halus"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-batik-500 focus:ring-1 focus:ring-batik-500 text-xs text-gray-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Local Knowledge Details */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Catatan Pengetahuan Lokal (Indigenous Knowledge & Craft Details)
              </label>
              <textarea
                name="localKnowledgeDetails"
                rows={3}
                value={formData.localKnowledgeDetails}
                onChange={handleInputChange}
                placeholder="Jelaskan jenis lilin malam (tawon kote, gondorukem), ukuran canting tembaga, formula pewarna alami (soga jawa/tingi), dan filosofi ornamen pakem yang digunakan..."
                className="w-full p-4 rounded-xl border border-gray-200 focus:border-batik-500 focus:ring-1 focus:ring-batik-500 text-xs text-gray-800 focus:outline-none leading-relaxed"
              ></textarea>
              <p className="text-[11px] text-gray-400 mt-1">
                Catatan ini akan menjadi dasar pengujian fisik oleh kurator verifikator komunitas.
              </p>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-100">
            <span className="text-xs text-gray-500">
              Transaksi akan memanggil fungsi <code className="font-mono text-batik-900 font-bold">registerProduct()</code> di Smart Contract.
            </span>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-8 py-3 bg-batik-900 hover:bg-batik-800 text-white rounded-xl text-xs font-semibold shadow-md transition-all active:scale-95 flex items-center justify-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-batik-gold" />
                  <span>Mendaftarkan ke Blockchain...</span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4 text-batik-gold" />
                  <span>Daftarkan Karya Batik</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* DAFTAR KARYA BATIK MILIK SANGGAR INI */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-batik-900">
              Karya yang Anda Daftarkan
            </h2>
            <p className="text-xs text-gray-500">
              Riwayat registrasi batik dari wallet Anda ({account ? formatAddress(account) : "Belum terhubung"})
            </p>
          </div>

          <div className="flex items-center space-x-2">
            {/* Filter Tabs */}
            <div className="inline-flex p-1 bg-gray-100 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab("my")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === "my"
                    ? "bg-white text-batik-900 shadow-xs"
                    : "text-gray-500 hover:text-batik-900"
                }`}
              >
                Dompet Saya ({myProducts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === "all"
                    ? "bg-white text-batik-900 shadow-xs"
                    : "text-gray-500 hover:text-batik-900"
                }`}
              >
                Semua Terdaftar ({allRegisteredProducts.length})
              </button>
            </div>

            <button
              onClick={() => fetchArtisanProducts(account)}
              className="p-2 text-batik-700 hover:text-batik-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              title="Segarkan Data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {isLoadingProducts ? (
          <div className="p-8 text-center text-xs text-gray-500 bg-white rounded-2xl border border-gray-200">
            <RefreshCw className="w-5 h-5 text-batik-gold animate-spin mx-auto mb-2" />
            <span>Memuat riwayat karya dari blockchain...</span>
          </div>
        ) : (activeTab === "my" ? myProducts : allRegisteredProducts).length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(activeTab === "my" ? myProducts : allRegisteredProducts).map((p) => {
              const id = p.productId.toString();
              const isMine = account && p.artisanAddress && p.artisanAddress.toLowerCase() === account.toLowerCase();
              return (
                <div
                  key={id}
                  className="p-5 bg-white rounded-2xl border border-batik-200 shadow-xs flex flex-col justify-between hover:border-batik-gold/60 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-1.5">
                        <span className="text-xs font-mono font-bold text-batik-900">#{id}</span>
                        {isMine && (
                          <span className="text-[10px] bg-batik-gold/15 text-batik-900 font-bold px-1.5 py-0.5 rounded">
                            Milik Anda
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.isVerified
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {p.isVerified ? "Terverifikasi" : "Pending Verifikasi"}
                      </span>
                    </div>

                    <h3 className="font-bold text-batik-900 text-sm">{p.motifName}</h3>
                    <p className="text-xs text-gray-600 mt-0.5 font-medium">{p.artisanName}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">{p.craftType} • {p.material}</p>
                    <div className="mt-2 pt-2 border-t border-gray-100 text-[10px] text-gray-400 font-mono space-y-0.5">
                      <div>Alamat: {formatAddress(p.artisanAddress)}</div>
                      <div>Waktu: {formatTimestamp(p.timestamp)}</div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                    <a
                      href={`/?id=${id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-batik-gold hover:text-batik-700 flex items-center space-x-1"
                    >
                      <span>Lihat Sertifikat</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setQrProduct(p)}
                      className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors shadow-xs ${
                        p.isVerified
                          ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                          : "bg-batik-100 hover:bg-batik-200 text-batik-900"
                      }`}
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>{p.isVerified ? "QR Asli" : "Label QR"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-gray-300 text-xs text-gray-500">
            {activeTab === "my" ? (
              account ? (
                <div>
                  <p className="font-medium text-gray-700 mb-1">
                    Belum ada batik yang didaftarkan dengan alamat wallet ini ({formatAddress(account)}).
                  </p>
                  <p className="text-gray-400">
                    Gunakan formulir di atas untuk mendaftarkan karya baru, atau klik tab <b>"Semua Terdaftar"</b> di atas untuk melihat batik yang sudah ada di blockchain.
                  </p>
                </div>
              ) : (
                "Hubungkan dompet Web3 MetaMask untuk melihat karya batik yang pernah Anda daftarkan."
              )
            ) : (
              "Belum ada karya batik yang terdaftar di blockchain lokal ini. Daftarkan karya perdana Anda menggunakan formulir di atas!"
            )}
          </div>
        )}
      </section>

      {/* MODAL LABEL QR CODE PRODUK */}
      <QRLabelModal
        isOpen={Boolean(qrProduct)}
        onClose={() => setQrProduct(null)}
        product={qrProduct}
      />
    </div>
  );
}
