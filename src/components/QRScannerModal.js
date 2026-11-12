"use client";

import React, { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, X, Upload, Sparkles, AlertCircle, RefreshCw } from "lucide-react";

export default function QRScannerModal({ isOpen, onClose, onScanSuccess }) {
  const [scanMode, setScanMode] = useState("camera"); // "camera" | "upload"
  const [errorMsg, setErrorMsg] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef(null);
  const readerElementId = "tracebatik-qr-reader";

  useEffect(() => {
    let html5QrCode = null;

    if (isOpen && scanMode === "camera") {
      const timer = setTimeout(async () => {
        try {
          setErrorMsg("");
          html5QrCode = new Html5Qrcode(readerElementId);
          scannerRef.current = html5QrCode;

          const config = {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          };

          await html5QrCode.start(
            { facingMode: "environment" },
            config,
            (decodedText) => {
              // Sukses scan
              handleParsedQR(decodedText);
            },
            () => {
              // Abaikan kegagalan scan per frame
            }
          );
          setIsScanning(true);
        } catch (err) {
          console.error("Camera scanner error:", err);
          setErrorMsg(
            "Tidak dapat mengakses kamera. Pastikan izin kamera telah diberikan atau gunakan opsi unggah gambar QR."
          );
          setIsScanning(false);
        }
      }, 300);

      return () => {
        clearTimeout(timer);
        if (scannerRef.current) {
          try {
            if (scannerRef.current.isScanning) {
              scannerRef.current.stop().then(() => {
                scannerRef.current.clear();
              });
            } else {
              scannerRef.current.clear();
            }
          } catch (e) {
            console.warn("Cleanup scanner error:", e);
          }
        }
      };
    }
  }, [isOpen, scanMode]);

  // Hentikan scanner saat modal ditutup
  const handleClose = async () => {
    if (scannerRef.current && isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (e) {
        console.warn("Error stopping scanner on close:", e);
      }
    }
    setIsScanning(false);
    setErrorMsg("");
    onClose();
  };

  // Parser hasil scan QR
  const handleParsedQR = async (decodedText) => {
    console.log("QR Terdeteksi:", decodedText);

    // Hentikan kamera
    if (scannerRef.current && isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (e) {
        console.warn(e);
      }
    }

    // Ekstrak Product ID dari URL atau teks langsung
    // Contoh format: http://localhost:3000/?id=1 atau https://.../?id=1 atau angka "1"
    let productId = decodedText;
    try {
      if (decodedText.includes("id=")) {
        const url = new URL(decodedText);
        const idParam = url.searchParams.get("id");
        if (idParam) productId = idParam;
      } else if (decodedText.startsWith("#")) {
        productId = decodedText.replace("#", "");
      }
    } catch {
      // Jika bukan URL valid, gunakan teks mentah
    }

    onScanSuccess(productId.trim());
    handleClose();
  };

  // Handle Scan dari Upload Gambar File
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setErrorMsg("");
      const html5QrCode = new Html5Qrcode("temp-file-reader");
      const result = await html5QrCode.scanFile(file, true);
      handleParsedQR(result);
      html5QrCode.clear();
    } catch (err) {
      console.error("File scan error:", err);
      setErrorMsg("Tidak dapat mendeteksi QR Code dari gambar yang diunggah. Coba foto yang lebih jelas.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-batik-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-batik-900 to-batik-800 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-batik-gold/20 rounded-xl text-batik-gold">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base">Pindai QR Code Batik</h3>
              <p className="text-xs text-batik-200">
                Arahkan kamera ke label atau sertifikat fisik kain batik
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-batik-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher: Kamera vs Upload File */}
        <div className="flex border-b border-gray-100 bg-gray-50/70 p-1.5 m-4 rounded-xl">
          <button
            onClick={() => setScanMode("camera")}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
              scanMode === "camera"
                ? "bg-white text-batik-900 shadow-sm"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Kamera Pemindai</span>
          </button>
          <button
            onClick={() => setScanMode("upload")}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
              scanMode === "upload"
                ? "bg-white text-batik-900 shadow-sm"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Unggah Gambar QR</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="px-6 pb-6">
          {errorMsg && (
            <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-2 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {scanMode === "camera" ? (
            <div className="relative">
              {/* Tempat render kamera Html5Qrcode */}
              <div
                id={readerElementId}
                className="overflow-hidden rounded-2xl bg-black aspect-square flex items-center justify-center text-white text-xs border-2 border-dashed border-batik-300"
              >
                {!isScanning && (
                  <div className="flex flex-col items-center space-y-2 text-gray-400 p-6 text-center">
                    <RefreshCw className="w-6 h-6 animate-spin text-batik-gold" />
                    <span>Mengaktifkan kamera perangkat...</span>
                  </div>
                )}
              </div>
              <p className="mt-3 text-center text-xs text-gray-500">
                Posisikan barcode QR pas di dalam kotak pemindai untuk membaca data blockchain.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <label className="border-2 border-dashed border-batik-300 hover:border-batik-500 bg-batik-50/40 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors group">
                <div className="p-4 bg-batik-100 rounded-full text-batik-700 group-hover:scale-110 transition-transform mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <span className="font-semibold text-sm text-batik-900 mb-1">
                  Pilih file foto QR Code
                </span>
                <span className="text-xs text-gray-500 text-center">
                  Mendukung format PNG, JPG, JPEG dari tag label batik
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <div id="temp-file-reader" className="hidden"></div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
