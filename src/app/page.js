"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getReadOnlyContract, isContractDeployed } from "../lib/web3";
import QRScannerModal from "../components/QRScannerModal";
import AuthenticityCertificate from "../components/AuthenticityCertificate";
import {
  ShieldCheck,
  Search,
  Camera,
  Sparkles,
  Layers,
  Award,
  RefreshCw,
  AlertCircle,
  HelpCircle,
  ChevronRight,
  Flame,
  ArrowRight,
} from "lucide-react";

function HomeContent() {
  const searchParams = useSearchParams();
  const [productIdInput, setProductIdInput] = useState("");
  const [productData, setProductData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [allProducts, setAllProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);

  // Ambil data produk awal dan dengarkan query string ?id=X
  useEffect(() => {
    fetchLatestProducts();

    const idFromQuery = searchParams.get("id");
    if (idFromQuery) {
      setProductIdInput(idFromQuery);
      fetchProductById(idFromQuery);
    } else {
      // Default load produk #1 jika ada agar halaman langsung menarik
      fetchProductById("1", false);
    }
  }, [searchParams]);

  // Mengambil ringkasan semua produk di blockchain
  const fetchLatestProducts = async () => {
    try {
      const contract = getReadOnlyContract();
      const count = await contract.getTotalProducts();
      setTotalProducts(Number(count));

      if (Number(count) > 0) {
        const items = await contract.getAllProducts();
        setAllProducts([...items].reverse());
      }
    } catch (err) {
      console.warn("Gagal mengambil daftar produk:", err);
    }
  };

  // Mengambil spesifik produk berdasarkan ID
  const fetchProductById = async (id, showError = true) => {
    if (!id || isNaN(Number(id)) || Number(id) <= 0 || !Number.isInteger(Number(id))) {
      if (showError) {
        setProductData(null);
        setErrorMsg(
          "Kode QR atau ID produk tidak valid / tidak dikenali oleh sistem TraceBatik. Waspada terhadap kemungkinan label palsu."
        );
      }
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const deployed = await isContractDeployed();
      if (!deployed) {
        if (showError) {
          setErrorMsg(
            "Smart Contract belum aktif di node Hardhat lokal. Jalankan 'npm run node' dan 'npm run deploy:local'."
          );
        }
        setProductData(null);
        return;
      }

      const contract = getReadOnlyContract();
      const product = await contract.getProduct(Number(id));

      if (!product || product.motifName === "") {
        setErrorMsg(`Produk dengan ID #${id} tidak terdaftar di blockchain TraceBatik.`);
        setProductData(null);
      } else {
        setProductData(product);
      }
    } catch (err) {
      console.error("Gagal membaca produk dari blockchain:", err);
      if (showError) {
        setErrorMsg(
          `Produk #${id} TIDAK TERDAFTAR di blockchain TraceBatik! Pastikan ID benar atau waspadai produk tiruan yang tidak terverifikasi.`
        );
      }
      setProductData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProductById(productIdInput);
  };

  const handleScanSuccess = (scannedId) => {
    setProductIdInput(scannedId);
    fetchProductById(scannedId);
  };

  return (
    <div className="space-y-16 pb-12">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-14 sm:pb-16 text-center">
        {/* Decorative Badge */}
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-batik-gold/15 border border-batik-gold/30 text-batik-900 text-xs font-semibold mb-6 shadow-xs animate-fadeIn">
          <Sparkles className="w-3.5 h-3.5 text-batik-gold" />
          <span>Sistem Verifikasi Warisan Budaya Berbasis Web3 & Blockchain</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-batik-900 tracking-tight max-w-4xl mx-auto leading-tight">
          Verifikasi Keaslian <span className="text-batik-gold">Batik Nusantara</span> Berbasis Pengetahuan Lokal
        </h1>

        <p className="mt-4 sm:mt-6 text-sm sm:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Kombinasi teknologi <strong>Smart Contract Blockchain</strong> dan indikator fisik{" "}
          <strong>Pengetahuan Lokal (Indigenous Knowledge)</strong> untuk melindungi batik tulis & cap
          asli dari pemalsuan tekstil printing tiruan.
        </p>

        {/* VERIFICATION SEARCH BAR & SCAN BUTTON */}
        <div className="mt-10 max-w-xl mx-auto px-4">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row gap-2 bg-white p-2.5 rounded-2xl sm:rounded-3xl shadow-batik border border-batik-200"
          >
            <div className="relative flex-1 flex items-center">
              <Search className="w-5 h-5 text-gray-400 absolute left-4" />
              <input
                type="text"
                value={productIdInput}
                onChange={(e) => setProductIdInput(e.target.value)}
                placeholder="Ketik ID Produk (contoh: 1, 2)..."
                className="w-full pl-11 pr-4 py-3 bg-transparent text-sm text-batik-900 placeholder-gray-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="flex items-center justify-center space-x-1.5 px-4 py-3 bg-batik-100 hover:bg-batik-200 text-batik-900 rounded-xl font-semibold text-xs transition-colors"
                title="Pindai QR Code via Kamera"
              >
                <Camera className="w-4 h-4 text-batik-700" />
                <span className="hidden sm:inline">Pindai QR</span>
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center justify-center space-x-1.5 px-6 py-3 bg-batik-900 hover:bg-batik-800 text-white rounded-xl font-semibold text-xs shadow-sm transition-all active:scale-95 flex-1 sm:flex-initial"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-batik-gold" />
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-batik-gold" />
                    <span>Periksa</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Test Buttons */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-gray-500 font-medium">Uji Coba Cepat Sampel:</span>
            <button
              onClick={() => {
                setProductIdInput("1");
                fetchProductById("1");
              }}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors font-medium"
            >
              #1 Parang Barong (Terverifikasi)
            </button>
            <button
              onClick={() => {
                setProductIdInput("2");
                fetchProductById("2");
              }}
              className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors font-medium"
            >
              #2 Megamendung (Pending)
            </button>
            <button
              onClick={() => {
                setProductIdInput("3");
                fetchProductById("3");
              }}
              className="px-2.5 py-1 rounded-lg bg-batik-50 text-batik-800 border border-batik-200 hover:bg-batik-100 transition-colors font-medium"
            >
              #3 Pekalongan (Pending)
            </button>
          </div>
        </div>
      </section>

      {/* ERROR MESSAGE DISPLAY */}
      {errorMsg && (
        <div className="max-w-3xl mx-auto px-4">
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-rose-800 animate-fadeIn">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block mb-0.5">Pemeriksaan Gagal</span>
              <span>{errorMsg}</span>
            </div>
          </div>
        </div>
      )}

      {/* AUTHENTICITY CERTIFICATE DISPLAY */}
      {isLoading ? (
        <div className="max-w-4xl mx-auto p-12 bg-white rounded-3xl border border-batik-200 flex flex-col items-center justify-center text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-batik-gold animate-spin" />
          <span className="font-bold text-batik-900 text-sm">
            Membaca data kriptografi dari Smart Contract blockchain...
          </span>
          <span className="text-xs text-gray-400">
            Memverifikasi status keaslian dan tanda tangan digital verifikator
          </span>
        </div>
      ) : (
        productData && (
          <section className="max-w-4xl mx-auto px-4">
            <AuthenticityCertificate product={productData} />
          </section>
        )
      )}

      {/* EDUKASI: 5 PILAR PENGETAHUAN LOKAL */}
      <section className="max-w-5xl mx-auto px-4 pt-10">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-batik-gold uppercase tracking-wider block mb-1">
            Metodologi Kurasi Budaya
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-batik-900">
            5 Indikator Pengetahuan Lokal Tradisional
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 max-w-xl mx-auto mt-2">
            Bagaimana verifikator dan tetua paguyuban membuktikan keaslian batik tulis & cap secara fisik
            sebelum disahkan ke dalam blockchain.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-batik-200 shadow-xs hover:border-batik-400 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-batik-50 text-batik-gold flex items-center justify-center font-bold text-base mb-4">
              1
            </div>
            <h3 className="font-bold text-batik-900 text-sm mb-1.5">
              Ketembusan Lilin Malam
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Batik tulis asli memiliki pola motif malam yang tembus sempurna di kedua sisi kain (luar dan dalam),
              tidak seperti printing satu sisi buatan pabrik.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-batik-200 shadow-xs hover:border-batik-400 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-batik-50 text-batik-gold flex items-center justify-center font-bold text-base mb-4">
              2
            </div>
            <h3 className="font-bold text-batik-900 text-sm mb-1.5">
              Fluiditas Goresan Canting
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Garis malam canting manual memiliki karakteristik luwes, ketebalan bervariasi alami tanpa repetisi mekanis
              cetakan raster atau piksel mesin printing.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-batik-200 shadow-xs hover:border-batik-400 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-batik-50 text-batik-gold flex items-center justify-center font-bold text-base mb-4">
              3
            </div>
            <h3 className="font-bold text-batik-900 text-sm mb-1.5">
              Aroma Alami Lilin Malam
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Kain menyimpan aroma khas lilin lebah liar, gondorukem pinus, dan damar batu dari proses pelorotan,
              berbeda dari bau tinta kimiawi tekstil printing.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-batik-200 shadow-xs hover:border-batik-400 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-batik-50 text-batik-gold flex items-center justify-center font-bold text-base mb-4">
              4
            </div>
            <h3 className="font-bold text-batik-900 text-sm mb-1.5">
              Pakem Filosofis Motif Adat
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Kesesuaian makna ornamen motif lokal (misal: parang, kawung, megamendung) terhadap filosofi luhur
              daerah asalnya.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-batik-200 shadow-xs hover:border-batik-400 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-batik-50 text-batik-gold flex items-center justify-center font-bold text-base mb-4">
              5
            </div>
            <h3 className="font-bold text-batik-900 text-sm mb-1.5">
              Kualitas Serat & Pewarnaan
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Pemeriksaan serat kain mori katun primissima atau sutra ATBM serta teknik fiksasi pewarna alami
              (soga, indigofera, tunjung).
            </p>
          </div>

          <div className="p-6 bg-gradient-to-br from-batik-900 to-batik-indigo text-white rounded-2xl border border-batik-700 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-batik-gold uppercase tracking-wider block mb-1">
                Tanda Tangan Kriptografis
              </span>
              <h3 className="font-bold text-white text-sm mb-1.5">
                Pengesahan On-Chain
              </h3>
              <p className="text-xs text-batik-200 leading-relaxed">
                Hanya produk yang lulus kelima parameter di atas yang akan ditandatangani oleh akun verifikator
                resmi di Smart Contract.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-batik-gold">
              <span>Keamanan Ledger Terdesentralisasi</span>
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* DAFTAR BATIK TERDAFTAR DI BLOCKCHAIN */}
      {allProducts.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 pt-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-batik-900">
                Arsip Batik Terdaftar di Blockchain
              </h2>
              <p className="text-xs text-gray-500">
                Total {totalProducts} karya batik telah tercatat di ledger Smart Contract
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allProducts.map((p) => {
              const id = p.productId.toString();
              return (
                <div
                  key={id}
                  onClick={() => {
                    setProductIdInput(id);
                    fetchProductById(id);
                    window.scrollTo({ top: 400, behavior: "smooth" });
                  }}
                  className="p-5 bg-white rounded-2xl border border-batik-200/80 hover:border-batik-500 hover:shadow-batik transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-gray-400 group-hover:text-batik-gold">
                      #{id}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.isVerified
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {p.isVerified ? "Terverifikasi" : "Pending"}
                    </span>
                  </div>

                  <h3 className="font-bold text-batik-900 text-sm group-hover:text-batik-700 transition-colors">
                    {p.motifName}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                    {p.artisanName} • {p.region}
                  </p>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-batik-gold font-semibold">
                    <span>Lihat Detail Sertifikat</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* QR SCANNER MODAL */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <RefreshCw className="w-8 h-8 text-batik-gold animate-spin" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
