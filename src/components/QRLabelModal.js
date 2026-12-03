"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  X,
  Download,
  Copy,
  Check,
  ShieldCheck,
  Clock,
  ExternalLink,
  QrCode,
  Printer,
} from "lucide-react";

/**
 * Modal untuk menampilkan, mengunduh (PNG), dan mencetak Label QR Code produk batik.
 */
export default function QRLabelModal({ isOpen, onClose, product }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !product) return null;

  const id = product.productId.toString();
  const isVerified = Boolean(product.isVerified);
  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const verificationUrl = `${origin}/?id=${id}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(verificationUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /**
   * Mengonversi SVG QR Code menjadi gambar PNG hang-tag siap cetak & scan.
   */
  const handleDownloadPNG = () => {
    const svg = document.getElementById(`modal-qr-svg-${id}`);
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      const width = 420;
      const height = 520;
      canvas.width = width;
      canvas.height = height;

      // Background kartu putih
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);

      // Bingkai emas
      ctx.strokeStyle = isVerified ? "#10B981" : "#C59A44";
      ctx.lineWidth = 6;
      ctx.strokeRect(12, 12, width - 24, height - 24);

      // Header Banner Navy
      ctx.fillStyle = "#1B2A4A";
      ctx.fillRect(15, 15, width - 30, 68);

      ctx.fillStyle = "#C59A44";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("TRACEBATIK • LABEL KEASLIAN", width / 2, 46);

      ctx.fillStyle = "#E5C07B";
      ctx.font = "11px system-ui, sans-serif";
      ctx.fillText("Pindai QR untuk cek keaslian di Blockchain", width / 2, 68);

      // Gambar QR Code di tengah
      const qrSize = 240;
      ctx.drawImage(img, (width - qrSize) / 2, 100, qrSize, qrSize);

      // Badge Status Verifikasi
      ctx.fillStyle = isVerified ? "#D1FAE5" : "#FEF3C7";
      ctx.fillRect(70, 355, width - 140, 30);
      ctx.fillStyle = isVerified ? "#065F46" : "#92400E";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText(
        isVerified ? "✓ TERVERIFIKASI ASLI ON-CHAIN" : "⏳ MENUNGGU VERIFIKASI",
        width / 2,
        375
      );

      // Detail Batik
      ctx.fillStyle = "#1B2A4A";
      ctx.font = "bold 16px system-ui, sans-serif";
      const motifLabel =
        product.motifName.length > 32
          ? `${product.motifName.slice(0, 30)}...`
          : product.motifName;
      ctx.fillText(motifLabel, width / 2, 415);

      ctx.fillStyle = "#4B5563";
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillText(`${product.artisanName}`, width / 2, 438);
      ctx.fillText(`${product.region}`, width / 2, 456);

      ctx.fillStyle = "#9E5F35";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`Product ID: #${id} • Chain ID: 31337`, width / 2, 486);

      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `TraceBatik-QR-${id}-${product.motifName.replace(/\s+/g, "_")}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    const encodedSvg = window.btoa(unescape(encodeURIComponent(svgData)));
    img.src = `data:image/svg+xml;base64,${encodedSvg}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-batik-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div
          className={`p-5 text-white flex items-center justify-between ${
            isVerified
              ? "bg-gradient-to-r from-emerald-900 via-batik-900 to-batik-indigo"
              : "bg-gradient-to-r from-amber-900 via-batik-900 to-batik-800"
          }`}
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/10 rounded-xl text-batik-gold-light">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">
                Label QR Verifikasi Konsumen
              </h3>
              <p className="text-[11px] text-batik-200">
                Pindai untuk membuktikan keaslian batik #{id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-batik-200 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Tutup modal QR"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Label Tag */}
        <div className="p-6 bg-batik-50/50 flex flex-col items-center text-center space-y-4">
          <div className="w-full max-w-xs bg-white rounded-2xl border-2 border-batik-gold/60 p-5 shadow-batik flex flex-col items-center space-y-3">
            {/* Status Badge */}
            <div
              className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                isVerified
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                  : "bg-amber-100 text-amber-800 border border-amber-300"
              }`}
            >
              {isVerified ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>TERVERIFIKASI ASLI</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>MENUNGGU APPROVE</span>
                </>
              )}
            </div>

            {/* QR Code SVG */}
            <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-inner">
              <QRCodeSVG
                id={`modal-qr-svg-${id}`}
                value={verificationUrl}
                size={190}
                level="H"
                includeMargin={true}
              />
            </div>

            {/* Info Produk */}
            <div className="space-y-0.5">
              <span className="text-[11px] font-mono font-bold text-batik-gold">
                ID PRODUK #{id}
              </span>
              <h4 className="font-extrabold text-batik-900 text-sm leading-snug">
                {product.motifName}
              </h4>
              <p className="text-xs text-gray-600">{product.artisanName}</p>
              <p className="text-[11px] text-gray-400">{product.region}</p>
            </div>
          </div>

          {/* Tautan Verifikasi */}
          <div className="w-full flex items-center space-x-2 bg-white px-3 py-2 rounded-xl border border-batik-200 text-xs">
            <input
              type="text"
              readOnly
              value={verificationUrl}
              className="flex-1 text-[11px] font-mono text-gray-600 bg-transparent focus:outline-none truncate"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="p-1.5 text-batik-700 hover:text-batik-900 transition-colors"
              title="Salin tautan verifikasi"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
            <a
              href={verificationUrl}
              target="_blank"
              rel="noreferrer"
              className="p-1.5 text-batik-700 hover:text-batik-900 transition-colors"
              title="Buka sertifikat"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* Action Buttons */}
          <div className="w-full flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleDownloadPNG}
              className="flex-1 flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-batik-900 hover:bg-batik-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95"
            >
              <Download className="w-4 h-4 text-batik-gold" />
              <span>Unduh Label QR (PNG)</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center justify-center space-x-1.5 px-3.5 py-2.5 bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-xl text-xs font-semibold transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
