"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { formatAddress, formatTimestamp, CONTRACT_ADDRESS } from "../lib/web3";
import QRLabelModal from "./QRLabelModal";
import {
  ShieldCheck,
  Clock,
  MapPin,
  Sparkles,
  Layers,
  Award,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Share2,
  Printer,
  ChevronRight,
  ExternalLink,
  QrCode,
} from "lucide-react";

export default function AuthenticityCertificate({ product }) {
  const [copiedText, setCopiedText] = useState("");
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);

  if (!product) return null;

  const isVerified = product.isVerified;
  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const verificationUrl = `${origin}/?id=${product.productId.toString()}`;

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(""), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  // 5 Indikator Pengetahuan Lokal Tradisional
  const localKnowledgeChecklist = [
    {
      title: "Ketembusan Lilin Malam (Wax Penetration)",
      desc: "Lilin menembus kedua sisi kain secara merata (identitas utama batik tulis tangan)",
      passed: isVerified,
    },
    {
      title: "Goresan Canting Alami (Organic Fluidity)",
      desc: "Garis malam luwes tanpa pola pixel digital/sablon mesin tiruan",
      passed: isVerified,
    },
    {
      title: "Uji Aroma Lilin Malam Alami (Traditional Wax Aroma)",
      desc: "Aroma khas gondorukem dan lilin lebah alami teridentifikasi saat pelorotan",
      passed: isVerified,
    },
    {
      title: "Kesesuaian Filosofi & Pakem Motif",
      desc: `Motif ${product.motifName} sesuai dengan ornamen pakem budaya ${product.region}`,
      passed: isVerified,
    },
    {
      title: "Keaslian Serat Bahan & Fiksasi Pewarna",
      desc: `Bahan ${product.material} lolos uji ketahanan serat alami`,
      passed: isVerified,
    },
  ];

  return (
    <div className="bg-white rounded-3xl border border-batik-200/80 shadow-batik overflow-hidden animate-fadeIn">
      {/* Top Banner Status */}
      <div
        className={`p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
          isVerified
            ? "bg-gradient-to-r from-emerald-900 via-batik-900 to-batik-indigo"
            : "bg-gradient-to-r from-amber-900 via-batik-900 to-batik-800"
        }`}
      >
        <div className="flex items-center space-x-4">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg ${
              isVerified
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-400/40"
                : "bg-amber-500/20 text-amber-400 border border-amber-400/40"
            }`}
          >
            {isVerified ? (
              <ShieldCheck className="w-10 h-10 animate-pulse-subtle" />
            ) : (
              <Clock className="w-10 h-10" />
            )}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  isVerified
                    ? "bg-emerald-500 text-white"
                    : "bg-amber-500 text-batik-900"
                }`}
              >
                {isVerified ? "Terverifikasi Asli (Blockchain)" : "Menunggu Verifikasi Kurator"}
              </span>
              <span className="text-batik-200 text-xs font-mono">
                ID: #{product.productId.toString()}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {product.motifName}
            </h2>
            <p className="text-xs text-batik-200 flex items-center mt-1">
              <MapPin className="w-3.5 h-3.5 mr-1 text-batik-gold" />
              <span>{product.region}</span>
              <span className="mx-2">•</span>
              <span>Karya: {product.artisanName}</span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
          <button
            onClick={() => setIsQRModalOpen(true)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm ${
              isVerified
                ? "bg-emerald-500 hover:bg-emerald-400 text-white"
                : "bg-white/15 hover:bg-white/25 text-white border border-white/20"
            }`}
            title="Tampilkan & Unduh Label QR Code"
          >
            <QrCode className="w-4 h-4" />
            <span>Label QR</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all"
            title="Cetak Sertifikat"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Cetak</span>
          </button>
          <button
            onClick={() => handleCopy(window.location.href, "share")}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-batik-gold hover:bg-batik-gold-light text-batik-900 transition-all font-semibold shadow-sm"
            title="Salin Tautan Sertifikat"
          >
            {copiedText === "share" ? (
              <>
                <Check className="w-4 h-4" />
                <span>Tersalin!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>Bagikan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Body Details */}
      <div className="p-6 sm:p-8 space-y-8">
        {/* Atribut Utama Batik */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-batik-50/70 rounded-2xl border border-batik-200/60">
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Teknik Kerajinan
            </span>
            <div className="flex items-center space-x-1.5 text-batik-900 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-batik-gold" />
              <span>{product.craftType}</span>
            </div>
          </div>

          <div className="p-4 bg-batik-50/70 rounded-2xl border border-batik-200/60">
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Bahan Kain Dasar
            </span>
            <div className="flex items-center space-x-1.5 text-batik-900 font-bold text-sm">
              <Layers className="w-4 h-4 text-batik-gold" />
              <span>{product.material}</span>
            </div>
          </div>

          <div className="p-4 bg-batik-50/70 rounded-2xl border border-batik-200/60">
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Waktu Pencatatan
            </span>
            <span className="text-batik-900 font-semibold text-xs block leading-tight">
              {formatTimestamp(product.timestamp)}
            </span>
          </div>

          <div className="p-4 bg-batik-50/70 rounded-2xl border border-batik-200/60">
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Status Sertifikasi
            </span>
            <span
              className={`text-xs font-bold inline-block px-2 py-0.5 rounded ${
                isVerified
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {isVerified ? "Sah di Blockchain" : "Menunggu Kurasi"}
            </span>
          </div>
        </div>

        {/* Catatan Pengetahuan Lokal Pengrajin */}
        <div className="p-5 bg-gradient-to-r from-batik-50 to-white rounded-2xl border border-batik-200">
          <div className="flex items-center space-x-2 text-batik-900 font-bold text-sm mb-2">
            <Award className="w-4 h-4 text-batik-gold" />
            <span>Kearifan Lokal & Catatan Pembuatan (Local Indigenous Knowledge):</span>
          </div>
          <p className="text-xs sm:text-sm text-gray-700 leading-relaxed italic bg-white/70 p-3.5 rounded-xl border border-batik-100">
            "{product.localKnowledgeDetails || "Tidak ada catatan khusus yang disertakan."}"
          </p>
        </div>

        {/* Hasil Pengujian Indikator Pengetahuan Lokal */}
        <div className="border border-batik-200 rounded-2xl p-6 bg-white shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-batik-900 text-base">
                Hasil Uji 5 Indikator Pengetahuan Lokal
              </h3>
              <p className="text-xs text-gray-500">
                Verifikasi fisik oleh kurator komunitas batik untuk membedakan dari printing tiruan
              </p>
            </div>
            {isVerified && (
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-full flex items-center">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                Lolos Penuh (5/5)
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            {localKnowledgeChecklist.map((item, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border flex items-start space-x-3 transition-colors ${
                  item.passed
                    ? "bg-emerald-50/50 border-emerald-200 text-emerald-950"
                    : "bg-gray-50 border-gray-200 text-gray-600"
                }`}
              >
                <div className="mt-0.5">
                  {item.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Clock className="w-4 h-4 text-amber-500" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold">{item.title}</div>
                  <div className="text-[11px] text-gray-600 mt-0.5">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Catatan Verifikator Komunitas */}
          {isVerified ? (
            <div className="mt-4 p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs">
              <span className="font-bold text-emerald-900 block mb-1">
                Tanda Tangan & Pernyataan Verifikator Komunitas:
              </span>
              <p className="text-emerald-800 italic">
                "{product.verificationNotes}"
              </p>
              <div className="mt-2 text-[11px] text-emerald-700 font-mono">
                Waktu Sign-off: {formatTimestamp(product.verificationTimestamp)}
              </div>
            </div>
          ) : (
            <div className="mt-4 p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>
                Kain batik ini sedang dalam antrean pengujian fisik oleh kurator komunitas batik
                setempat sebelum ditandatangani di blockchain.
              </span>
            </div>
          )}
        </div>

        {/* Bukti Kriptografi Blockchain (On-Chain Proof) */}
        <div className="border border-batik-200 rounded-2xl p-6 bg-batik-50/40">
          <h3 className="font-bold text-batik-900 text-base mb-1">
            Bukti Kriptografis Blockchain (On-Chain Proof)
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Data tercatat permanen di blockchain lokal (Hardhat Chain ID: 31337)
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            {/* Kontrak Pintar */}
            <div className="p-3.5 bg-white rounded-xl border border-gray-200">
              <span className="text-[10px] text-gray-500 font-sans uppercase font-bold block mb-1">
                Alamat Smart Contract (BatikRegistry):
              </span>
              <div className="flex items-center justify-between">
                <span className="text-batik-900 font-semibold truncate">{CONTRACT_ADDRESS}</span>
                <button
                  onClick={() => handleCopy(CONTRACT_ADDRESS, "contract")}
                  className="text-gray-400 hover:text-batik-700 ml-2"
                  title="Salin"
                >
                  {copiedText === "contract" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Wallet Pengrajin */}
            <div className="p-3.5 bg-white rounded-xl border border-gray-200">
              <span className="text-[10px] text-gray-500 font-sans uppercase font-bold block mb-1">
                Wallet Pengrajin (Registrant):
              </span>
              <div className="flex items-center justify-between">
                <span className="text-batik-900 font-semibold truncate">
                  {product.artisanAddress}
                </span>
                <button
                  onClick={() => handleCopy(product.artisanAddress, "artisan")}
                  className="text-gray-400 hover:text-batik-700 ml-2"
                  title="Salin"
                >
                  {copiedText === "artisan" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Wallet Verifikator */}
            <div className="p-3.5 bg-white rounded-xl border border-gray-200 sm:col-span-2">
              <span className="text-[10px] text-gray-500 font-sans uppercase font-bold block mb-1">
                Wallet Verifikator Komunitas (Digital Signer):
              </span>
              <div className="flex items-center justify-between">
                <span className="text-batik-900 font-semibold truncate">
                  {product.verifierAddress && product.verifierAddress !== "0x0000000000000000000000000000000000000000"
                    ? product.verifierAddress
                    : "Belum ditandatangani oleh verifikator"}
                </span>
                {product.verifierAddress && (
                  <button
                    onClick={() => handleCopy(product.verifierAddress, "verifier")}
                    className="text-gray-400 hover:text-batik-700 ml-2"
                    title="Salin"
                  >
                    {copiedText === "verifier" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Supply Chain Traceability Timeline */}
        <div className="border border-batik-200 rounded-2xl p-6 bg-white">
          <h3 className="font-bold text-batik-900 text-base mb-1">
            Garis Waktu Rantai Nilai (Supply Chain Timeline)
          </h3>
          <p className="text-xs text-gray-500 mb-6">
            Jejak proses dari sanggar pengrajin hingga pengesahan sertifikat digital
          </p>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-batik-200">
            {/* Step 1 */}
            <div className="relative">
              <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-batik-gold ring-4 ring-white"></div>
              <div className="text-xs font-bold text-batik-900">
                Pencatatan Awal oleh Pengrajin Sanggar
              </div>
              <div className="text-[11px] text-gray-600 mt-0.5">
                {product.artisanName} mendaftarkan karya motif {product.motifName} ke Smart Contract.
              </div>
              <div className="text-[10px] font-mono text-gray-400 mt-1">
                Waktu: {formatTimestamp(product.timestamp)}
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <div
                className={`absolute -left-6 top-1 w-4 h-4 rounded-full ring-4 ring-white ${
                  isVerified ? "bg-emerald-500" : "bg-amber-400"
                }`}
              ></div>
              <div className="text-xs font-bold text-batik-900">
                Kurasi & Pengujian Fisik Pengetahuan Lokal
              </div>
              <div className="text-[11px] text-gray-600 mt-0.5">
                Pengujian 5 indikator: ketembusan lilin, keaslian canting, aroma malam, pakem filosofi, dan kain.
              </div>
              <div className="text-[10px] font-mono text-gray-400 mt-1">
                Status: {isVerified ? "Lolos Seluruh Pengujian" : "Sedang Berlangsung"}
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <div
                className={`absolute -left-6 top-1 w-4 h-4 rounded-full ring-4 ring-white ${
                  isVerified ? "bg-emerald-600" : "bg-gray-300"
                }`}
              ></div>
              <div className="text-xs font-bold text-batik-900">
                Tanda Tangan Digital Kriptografi Verifikator
              </div>
              <div className="text-[11px] text-gray-600 mt-0.5">
                {isVerified
                  ? `Ditandatangani oleh akun verifikator (${formatAddress(product.verifierAddress)}).`
                  : "Menunggu tanda tangan digital verifikator berwenang."}
              </div>
              {isVerified && (
                <div className="text-[10px] font-mono text-emerald-600 mt-1">
                  Waktu Sign-off: {formatTimestamp(product.verificationTimestamp)}
                </div>
              )}
            </div>

            {/* Step 4 */}
            <div className="relative">
              <div
                className={`absolute -left-6 top-1 w-4 h-4 rounded-full ring-4 ring-white ${
                  isVerified ? "bg-emerald-700" : "bg-gray-300"
                }`}
              ></div>
              <div className="text-xs font-bold text-batik-900">
                Sertifikat Keaslian Abadi di Blockchain (Final)
              </div>
              <div className="text-[11px] text-gray-600 mt-0.5">
                {isVerified
                  ? "Produk diakui secara sah dan dilindungi dari pemalsuan tekstil printing tiruan."
                  : "Sertifikat final akan otomatis aktif setelah verifikator menandatangani transaksi."}
              </div>
            </div>
          </div>
        </div>

        {/* Kartu Label QR Resmi Produk */}
        <div className="border border-batik-200 rounded-2xl p-6 bg-gradient-to-br from-batik-50 via-white to-emerald-50/40 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <span
              className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                isVerified
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>{isVerified ? "QR Verifikasi Resmi (Approved)" : "QR Identitas Produk (Pending)"}</span>
            </span>
            <h3 className="font-bold text-batik-900 text-base">
              QR Code Verifikasi Customer
            </h3>
            <p className="text-xs text-gray-600 max-w-md leading-relaxed">
              {isVerified
                ? "Batik ini telah lolos kurasi dan disetujui. Pindai QR Code ini untuk memverifikasi langsung bahwa kain batik ini asli dan terdaftar di blockchain."
                : "QR Code ini dapat dicetak, namun status sertifikat baru akan menunjukkan 'Terverifikasi Asli' setelah kurator menyetujuinya di dashboard /verifier."}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setIsQRModalOpen(true)}
                className="inline-flex items-center space-x-1.5 px-4 py-2 bg-batik-900 hover:bg-batik-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95"
              >
                <QrCode className="w-4 h-4 text-batik-gold" />
                <span>Perbesar & Unduh Label QR (PNG)</span>
              </button>
            </div>
          </div>

          <div
            onClick={() => setIsQRModalOpen(true)}
            className="p-3 bg-white rounded-2xl border-2 border-batik-gold/50 shadow-sm cursor-pointer hover:scale-105 transition-transform flex-shrink-0"
            title="Klik untuk memperbesar & mengunduh QR"
          >
            <QRCodeSVG
              value={verificationUrl}
              size={120}
              level="H"
              includeMargin={true}
            />
          </div>
        </div>
      </div>

      <QRLabelModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        product={product}
      />
    </div>
  );
}
