"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { ethers } from "ethers";
import QRLabelModal from "../../components/QRLabelModal";
import {
  getSignerContract,
  getReadOnlyContract,
  connectWallet,
  formatAddress,
  formatTimestamp,
  HARDHAT_CHAIN_ID,
  switchToHardhatNetwork,
  HARDHAT_TEST_ACCOUNTS,
  isContractDeployed,
  parseWeb3Error,
  CONTRACT_ADDRESS,
  CONTRACT_ABI,
} from "../../lib/web3";
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileBadge2,
  Search,
  RefreshCw,
  Sparkles,
  KeyRound,
  Copy,
  Check,
  X,
  ExternalLink,
  ClipboardCheck,
  Layers,
  MapPin,
  Tag,
  AlertCircle,
  QrCode,
} from "lucide-react";

export default function VerifierPage() {
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Data Queue
  const [pendingProducts, setPendingProducts] = useState([]);
  const [verifiedProducts, setVerifiedProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("pending"); // "pending" | "verified"
  const [isLoadingQueue, setIsLoadingQueue] = useState(false);

  // Modal Verifikasi State
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationNotes, setVerificationNotes] = useState(
    "Telah lolos uji fisik 5 indikator pengetahuan lokal paguyuban: Lilin malam tembus kedua sisi kain, goresan luwes canting alami tanpa cetak raster, aroma lilin lebah asli, dan pakem filosofi daerah terpenuhi."
  );
  const [checklist, setChecklist] = useState({
    penetration: true,
    fluidity: true,
    aroma: true,
    philosophy: true,
    fiber: true,
  });

  const [txSuccess, setTxSuccess] = useState("");
  const [txError, setTxError] = useState("");
  const [copiedKey, setCopiedKey] = useState("");
  const [qrProduct, setQrProduct] = useState(null);

  // Indikator Pengetahuan Lokal
  const localKnowledgeCriteria = [
    {
      id: "penetration",
      title: "Uji Ketembusan Lilin Malam (Wax Line Penetration)",
      desc: "Pola malam lilin tembus merata ke sisi balik kain (karakteristik mutlak batik tulis/cap, bukan tekstil printing satu sisi).",
    },
    {
      id: "fluidity",
      title: "Uji Karakteristik Goresan Canting (Canting Line Fluidity)",
      desc: "Garis canting memiliki variasi ketebalan luwes dan alami, bebas dari pola raster titik piksel cetakan mesin.",
    },
    {
      id: "aroma",
      title: "Uji Aroma Lilin & Pelorotan Tradisional (Traditional Wax Aroma)",
      desc: "Aroma lilin lebah alami (kote) atau gondorukem tercium khas dari kain pasca-proses pelorotan air mendidih.",
    },
    {
      id: "philosophy",
      title: "Uji Kesesuaian Filosofi & Motif Pakem",
      desc: "Struktur ornamen motif selaras dengan pakem sejarah dan nilai budaya daerah asalnya.",
    },
    {
      id: "fiber",
      title: "Uji Kualitas Serat Kain & Pewarna Alami",
      desc: "Menggunakan serat alami (mori katun primissima / sutra ATBM) dengan fiksasi warna tradisional yang tahan cuci.",
    },
  ];

  // Inisialisasi Wallet & Akses
  useEffect(() => {
    async function init() {
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: "eth_accounts" });
          if (accounts && accounts.length > 0) {
            setAccount(accounts[0]);
            const currentChain = await window.ethereum.request({ method: "eth_chainId" });
            setChainId(parseInt(currentChain, 16));
            await verifyAuthorization(accounts[0]);
          } else {
            setIsCheckingAuth(false);
          }

          window.ethereum.on("accountsChanged", async (accs) => {
            if (accs.length > 0) {
              setAccount(accs[0]);
              await verifyAuthorization(accs[0]);
            } else {
              setAccount("");
              setIsAuthorized(false);
              setIsCheckingAuth(false);
            }
          });
        } catch (e) {
          console.warn("Init verifier error:", e);
          setIsCheckingAuth(false);
        }
      } else {
        setIsCheckingAuth(false);
      }
    }
    init();
    fetchQueueData();
  }, []);

  const verifyAuthorization = async (userAddress) => {
    setIsCheckingAuth(true);
    try {
      const contract = getReadOnlyContract();
      const status = await contract.isVerifier(userAddress);
      setIsAuthorized(status);
    } catch (e) {
      console.warn("Cek hak verifikator gagal:", e);
      setIsAuthorized(false);
    } finally {
      setIsCheckingAuth(false);
    }
  };

  const fetchQueueData = async () => {
    setIsLoadingQueue(true);
    try {
      const contract = getReadOnlyContract();
      const pending = await contract.getPendingProducts();
      setPendingProducts([...pending].reverse());

      const all = await contract.getAllProducts();
      const verified = all.filter((p) => p.isVerified);
      setVerifiedProducts([...verified].reverse());
    } catch (e) {
      console.warn("Gagal mengambil antrean verifikasi:", e);
    } finally {
      setIsLoadingQueue(false);
    }
  };

  const handleConnect = async () => {
    try {
      const res = await connectWallet();
      setAccount(res.address);
      setChainId(res.chainId);
      await verifyAuthorization(res.address);
      if (!res.isCorrectNetwork) {
        await switchToHardhatNetwork();
      }
    } catch (err) {
      alert(err.message || "Gagal menghubungkan dompet.");
    }
  };

  const handleOpenModal = (product) => {
    setSelectedProduct(product);
    setTxError("");
    setTxSuccess("");
    // Default semua checklist tercentang
    setChecklist({
      penetration: true,
      fluidity: true,
      aroma: true,
      philosophy: true,
      fiber: true,
    });
  };

  const handleToggleCheck = (id) => {
    setChecklist((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSelectAll = (checked) => {
    setChecklist({
      penetration: checked,
      fluidity: checked,
      aroma: checked,
      philosophy: checked,
      fiber: checked,
    });
  };

  const countChecked = Object.values(checklist).filter(Boolean).length;

  // Eksekusi Transaksi Verifikasi & Sign-Off On-Chain
  const handleSignAndVerify = async () => {
    if (!selectedProduct) return;
    setTxError("");
    setTxSuccess("");

    if (countChecked < 5) {
      setTxError("Semua 5 indikator pengetahuan lokal harus terpenuhi untuk menandatangani sertifikat keaslian.");
      return;
    }

    if (!verificationNotes.trim()) {
      setTxError("Catatan hasil pengujian verifikator tidak boleh kosong.");
      return;
    }

    // Periksa status smart contract
    const deployed = await isContractDeployed();
    if (!deployed) {
      setTxError(
        "Smart Contract belum aktif di node Hardhat! Silakan jalankan 'npm run deploy:local' di terminal kedua Anda."
      );
      return;
    }

    setIsVerifying(true);

    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const signer = await browserProvider.getSigner();
      const signerAddress = await signer.getAddress();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      const productId = Number(selectedProduct.productId);

      // Ambil pending nonce dari node Hardhat langsung
      const currentNonce = await browserProvider.getTransactionCount(signerAddress, "pending");

      const tx = await contract.verifyAndSignProduct(
        productId,
        verificationNotes.trim(),
        { nonce: currentNonce }
      );

      const receipt = await tx.wait();

      // Trigger Confetti Party!
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#C59A44", "#10B981", "#1B2A4A", "#F59E0B"],
      });

      setTxSuccess(
        `Produk #${productId} (${selectedProduct.motifName}) berhasil diverifikasi & ditandatangani di blockchain!`
      );

      // Refresh data antrean
      await fetchQueueData();

      setTimeout(() => {
        setSelectedProduct(null);
        setTxSuccess("");
      }, 3000);
    } catch (err) {
      console.error("Gagal verifikasi on-chain:", err);
      const parsed = parseWeb3Error(err);
      setTxError(parsed.solution ? `${parsed.message} ${parsed.solution}` : parsed.message);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCopyKey = (key, id) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(""), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-batik-200">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-semibold mb-2">
            <FileBadge2 className="w-3.5 h-3.5 text-emerald-700" />
            <span>Portal Verifikator Komunitas & Dewan Pakar</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-batik-900 tracking-tight">
            Antrean Kurasi & Pengesahan On-Chain
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Uji fisik 5 indikator pengetahuan lokal dan berikan tanda tangan digital kriptografi yang abadi.
          </p>
        </div>

        {/* Status Hak Akses Verifikator */}
        <div className="flex items-center space-x-2">
          {account ? (
            <div
              className={`p-3 rounded-2xl border text-xs shadow-xs ${
                isAuthorized
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                  : "bg-amber-50 border-amber-300 text-amber-900"
              }`}
            >
              <div className="flex items-center space-x-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isAuthorized ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                ></span>
                <span className="font-bold">
                  {isAuthorized ? "Verifikator Resmi (Terotorisasi)" : "Bukan Akun Verifikator"}
                </span>
              </div>
              <div className="font-mono text-[11px] text-gray-600 mt-0.5">
                {formatAddress(account)}
              </div>
            </div>
          ) : (
            <button
              onClick={handleConnect}
              className="flex items-center space-x-2 px-4 py-2.5 bg-batik-900 text-white rounded-xl text-xs font-semibold hover:bg-batik-800 transition-colors shadow-sm"
            >
              <KeyRound className="w-4 h-4 text-batik-gold" />
              <span>Hubungkan Akun Verifikator</span>
            </button>
          )}
        </div>
      </div>

      {/* BANNER BANTUAN ROLE VERIFIKATOR JIKA BELUM TEROTORISASI */}
      {!isAuthorized && (
        <div className="p-5 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs animate-fadeIn">
          <div className="flex items-start space-x-3 text-amber-950">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block mb-1">
                Petunjuk Evaluasi Praktikum: Memerlukan Akun Verifikator (Deployer)
              </span>
              <p className="text-amber-800 leading-relaxed">
                Hanya alamat yang telah diberi hak otorisasi di Smart Contract yang dapat menandatangani
                verifikasi on-chain. Akun default adalah <strong>Akun #0 Deployer Hardhat</strong>:
              </p>
              <div className="mt-2 font-mono text-[11px] bg-white/80 p-2 rounded-lg border border-amber-200 text-gray-700 flex items-center justify-between">
                <span>Private Key: {HARDHAT_TEST_ACCOUNTS[0].privateKey.slice(0, 28)}...</span>
                <button
                  onClick={() => handleCopyKey(HARDHAT_TEST_ACCOUNTS[0].privateKey, "deployer-pk")}
                  className="px-2 py-0.5 bg-amber-200 hover:bg-amber-300 text-amber-900 rounded font-sans text-xs font-semibold transition-colors flex items-center space-x-1"
                >
                  {copiedKey === "deployer-pk" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Private Key</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB SWITCHER */}
      <div className="flex items-center justify-between border-b border-gray-200">
        <div className="flex space-x-4">
          <button
            onClick={() => setActiveTab("pending")}
            className={`pb-3 text-sm font-bold flex items-center space-x-2 border-b-2 transition-all ${
              activeTab === "pending"
                ? "border-batik-900 text-batik-900"
                : "border-transparent text-gray-400 hover:text-gray-700"
            }`}
          >
            <Clock className="w-4 h-4 text-amber-500" />
            <span>Antrean Menunggu Kurasi</span>
            <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full text-xs font-semibold">
              {pendingProducts.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("verified")}
            className={`pb-3 text-sm font-bold flex items-center space-x-2 border-b-2 transition-all ${
              activeTab === "verified"
                ? "border-batik-900 text-batik-900"
                : "border-transparent text-gray-400 hover:text-gray-700"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Arsip Terverifikasi On-Chain</span>
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-xs font-semibold">
              {verifiedProducts.length}
            </span>
          </button>
        </div>

        <button
          onClick={fetchQueueData}
          disabled={isLoadingQueue}
          className="text-xs text-batik-700 hover:text-batik-900 flex items-center space-x-1 pb-3"
          title="Perbarui data dari blockchain"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingQueue ? "animate-spin" : ""}`} />
          <span>Segarkan</span>
        </button>
      </div>

      {/* CONTENT: ANTREAN MENUNGGU VERIFIKASI */}
      {activeTab === "pending" && (
        <div className="space-y-4">
          {isLoadingQueue ? (
            <div className="p-12 text-center text-xs text-gray-500 bg-white rounded-3xl border border-batik-200">
              <RefreshCw className="w-6 h-6 text-batik-gold animate-spin mx-auto mb-2" />
              <span>Memuat antrean dari smart contract...</span>
            </div>
          ) : pendingProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingProducts.map((p) => {
                const id = p.productId.toString();
                return (
                  <div
                    key={id}
                    className="p-6 bg-white rounded-3xl border border-batik-200/90 hover:border-batik-500 hover:shadow-batik transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-0.5 bg-amber-50 text-amber-800 rounded-full text-xs font-bold border border-amber-200">
                          Menunggu Uji Fisik
                        </span>
                        <span className="text-xs font-mono font-bold text-gray-400">
                          ID: #{id}
                        </span>
                      </div>

                      <h3 className="font-extrabold text-batik-900 text-lg">
                        {p.motifName}
                      </h3>
                      <p className="text-xs text-gray-600 mt-1 flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-batik-gold" />
                        <span>{p.region}</span>
                        <span className="mx-1.5">•</span>
                        <span>{p.artisanName}</span>
                      </p>

                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2.5 bg-batik-50/60 rounded-xl">
                          <span className="text-[10px] text-gray-400 font-bold block uppercase">
                            Teknik
                          </span>
                          <span className="font-semibold text-batik-900">{p.craftType}</span>
                        </div>
                        <div className="p-2.5 bg-batik-50/60 rounded-xl">
                          <span className="text-[10px] text-gray-400 font-bold block uppercase">
                            Bahan
                          </span>
                          <span className="font-semibold text-batik-900">{p.material}</span>
                        </div>
                      </div>

                      <div className="mt-3 p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs">
                        <span className="font-bold text-gray-700 block mb-1">
                          Catatan Pengetahuan Lokal Pengrajin:
                        </span>
                        <p className="text-gray-600 line-clamp-2 italic">
                          "{p.localKnowledgeDetails || "Tidak ada catatan."}"
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-gray-400">
                        {formatTimestamp(p.timestamp)}
                      </span>

                      <button
                        onClick={() => handleOpenModal(p)}
                        className="flex items-center space-x-1.5 px-4 py-2 bg-batik-900 hover:bg-batik-800 text-white rounded-xl text-xs font-bold transition-all active:scale-95 shadow-sm"
                      >
                        <ClipboardCheck className="w-4 h-4 text-batik-gold" />
                        <span>Uji & Sahkan</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-gray-300 text-xs text-gray-500">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <span className="font-bold text-gray-700 block text-sm">
                Tidak ada antrean pending!
              </span>
              <span>
                Semua kain batik yang terdaftar telah selesai diverifikasi oleh tim kurator.
              </span>
            </div>
          )}
        </div>
      )}

      {/* CONTENT: ARSIP SUDAH TERVERIFIKASI */}
      {activeTab === "verified" && (
        <div className="space-y-4">
          {verifiedProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {verifiedProducts.map((p) => {
                const id = p.productId.toString();
                return (
                  <div
                    key={id}
                    className="p-6 bg-white rounded-3xl border border-emerald-200 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold flex items-center">
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          Terverifikasi On-Chain
                        </span>
                        <span className="text-xs font-mono font-bold text-gray-400">
                          ID: #{id}
                        </span>
                      </div>

                      <h3 className="font-extrabold text-batik-900 text-base">
                        {p.motifName}
                      </h3>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {p.artisanName} • {p.region}
                      </p>

                      <div className="mt-3 p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 text-xs">
                        <span className="font-bold text-emerald-950 block mb-0.5">
                          Hasil Uji & Pernyataan Verifikator:
                        </span>
                        <p className="text-emerald-900 italic line-clamp-2">
                          "{p.verificationNotes}"
                        </p>
                        <div className="mt-2 text-[10px] font-mono text-emerald-700">
                          Verifikator: {formatAddress(p.verifierAddress)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-gray-400">
                        Sah: {formatTimestamp(p.verificationTimestamp)}
                      </span>
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => setQrProduct(p)}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Label QR</span>
                        </button>
                        <a
                          href={`/?id=${id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-batik-gold hover:text-batik-700 flex items-center space-x-1"
                        >
                          <span>Sertifikat Publik</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-gray-300 text-xs text-gray-500">
              Belum ada produk yang diverifikasi.
            </div>
          )}
        </div>
      )}

      {/* MODAL CHECKLIST PENGETAHUAN LOKAL & DIGITAL SIGN-OFF */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border border-batik-200 overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-batik-900 via-batik-800 to-batik-indigo text-white flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 bg-batik-gold text-batik-900 font-bold text-xs rounded-full">
                    Kurasi Fisik
                  </span>
                  <span className="text-xs font-mono text-batik-200">
                    ID: #{selectedProduct.productId.toString()}
                  </span>
                </div>
                <h3 className="font-extrabold text-xl mt-1">
                  {selectedProduct.motifName}
                </h3>
                <p className="text-xs text-batik-200">
                  {selectedProduct.artisanName} • {selectedProduct.region}
                </p>
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="p-1.5 rounded-lg text-batik-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs">
              {/* Notifikasi Transaksi */}
              {txSuccess && (
                <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center space-x-3 text-emerald-900 font-medium">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span>{txSuccess}</span>
                </div>
              )}

              {txError && (
                <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl flex items-start space-x-3 text-rose-900">
                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                  <span>{txError}</span>
                </div>
              )}

              {/* Data Produk Ringkas */}
              <div className="p-4 bg-batik-50/70 rounded-2xl border border-batik-200 space-y-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-gray-500 font-bold block uppercase">
                      Teknik Kerajinan:
                    </span>
                    <span className="font-bold text-batik-900">{selectedProduct.craftType}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 font-bold block uppercase">
                      Bahan Kain:
                    </span>
                    <span className="font-bold text-batik-900">{selectedProduct.material}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-batik-200/60">
                  <span className="text-[10px] text-gray-500 font-bold block uppercase">
                    Catatan Pengrajin (Indigenous Formula):
                  </span>
                  <p className="text-gray-700 italic mt-0.5">
                    "{selectedProduct.localKnowledgeDetails || "Tidak disertakan"}"
                  </p>
                </div>
              </div>

              {/* Checklist 5 Indikator Pengetahuan Lokal */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-batik-900 text-sm">
                      Checklist Uji Pengetahuan Lokal (Local Knowledge Indicators)
                    </h4>
                    <p className="text-gray-500 text-[11px]">
                      Centang setelah kurator melakukan inspeksi fisik langsung terhadap kain batik
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-xs ${
                        countChecked === 5
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {countChecked}/5 Terpenuhi
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectAll(countChecked !== 5)}
                      className="text-batik-700 hover:text-batik-900 font-semibold underline text-[11px]"
                    >
                      {countChecked === 5 ? "Batal Semua" : "Pilih Semua"}
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {localKnowledgeCriteria.map((item) => (
                    <label
                      key={item.id}
                      className={`p-3.5 rounded-xl border flex items-start space-x-3 cursor-pointer transition-colors ${
                        checklist[item.id]
                          ? "bg-emerald-50/40 border-emerald-300"
                          : "bg-white border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checklist[item.id]}
                        onChange={() => handleToggleCheck(item.id)}
                        className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500 mt-0.5"
                      />
                      <div>
                        <div className="font-bold text-gray-900">{item.title}</div>
                        <div className="text-gray-500 text-[11px] mt-0.5">{item.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Form Input Catatan Verifikator */}
              <div>
                <label className="block font-bold text-batik-900 mb-1">
                  Catatan Pengesahan Verifikator (On-Chain Verification Statement):
                </label>
                <textarea
                  rows={3}
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  placeholder="Ketik pernyataan resmi hasil pengujian fisik dan kelayakan sertifikat keaslian..."
                  className="w-full p-3.5 rounded-xl border border-gray-200 focus:border-batik-500 focus:ring-1 focus:ring-batik-500 text-xs text-gray-800 focus:outline-none leading-relaxed"
                ></textarea>
                <p className="text-[10px] text-gray-400 mt-1">
                  Pernyataan ini akan disimpan permanen ke dalam blockchain bersama tanda tangan dompet Anda.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-[11px] text-gray-500">
                Aksi ini memanggil <code className="font-mono font-bold text-batik-900">verifyAndSignProduct()</code>.
              </span>

              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  disabled={isVerifying}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900 rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={handleSignAndVerify}
                  disabled={isVerifying || countChecked < 5}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center justify-center space-x-2 transition-all active:scale-95 flex-1 sm:flex-initial ${
                    countChecked === 5
                      ? "bg-emerald-600 hover:bg-emerald-500"
                      : "bg-gray-400 cursor-not-allowed"
                  }`}
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Menandatangani di Blockchain...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Tanda Tangani & Sahkan Produk</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL LABEL QR CODE PRODUK TERVERIFIKASI */}
      <QRLabelModal
        isOpen={Boolean(qrProduct)}
        onClose={() => setQrProduct(null)}
        product={qrProduct}
      />
    </div>
  );
}
