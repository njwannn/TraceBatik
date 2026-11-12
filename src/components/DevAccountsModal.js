"use client";

import React, { useState } from "react";
import { HARDHAT_TEST_ACCOUNTS, HARDHAT_RPC_URL, HARDHAT_CHAIN_ID, CONTRACT_ADDRESS } from "../lib/web3";
import { KeyRound, Copy, Check, Info, ShieldCheck, X } from "lucide-react";

export default function DevAccountsModal({ isOpen, onClose }) {
  const [copiedKey, setCopiedKey] = useState("");

  if (!isOpen) return null;

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(""), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-batik-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-batik-900 to-batik-indigo p-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-batik-gold/20 rounded-lg text-batik-gold">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Panduan Akun Hardhat untuk Evaluasi</h3>
              <p className="text-xs text-batik-200">
                Gunakan akun bawaan node lokal ini untuk menguji hak akses peran (Verifikator & Pengrajin)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-batik-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {/* Info Banner */}
          <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 flex items-start space-x-3 text-amber-900">
            <Info className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <span className="font-semibold">Konfigurasi Jaringan MetaMask:</span>
              <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1 font-mono">
                <div>RPC URL: <span className="text-batik-900 font-bold">{HARDHAT_RPC_URL}</span></div>
                <div>Chain ID: <span className="text-batik-900 font-bold">{HARDHAT_CHAIN_ID}</span></div>
                <div>Symbol: <span className="text-batik-900 font-bold">ETH</span></div>
                <div className="truncate">Kontrak: <span className="text-batik-900 font-bold">{CONTRACT_ADDRESS.slice(0, 10)}...</span></div>
              </div>
            </div>
          </div>

          {/* List Akun */}
          <div className="space-y-4">
            {HARDHAT_TEST_ACCOUNTS.map((acc, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-batik-200 bg-batik-50/50 hover:bg-batik-100/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-batik-gold/20 text-batik-800">
                      Akun #{idx}
                    </span>
                    <span className="font-bold text-batik-900">{acc.role}</span>
                  </div>
                  {idx === 0 && (
                    <span className="flex items-center text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                      Hak Akses Sign-off
                    </span>
                  )}
                </div>

                <p className="text-xs text-gray-600 mb-3">{acc.description}</p>

                <div className="space-y-2">
                  <div>
                    <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">
                      Address:
                    </div>
                    <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border border-gray-200 font-mono text-xs text-gray-700">
                      <span className="truncate">{acc.address}</span>
                      <button
                        onClick={() => handleCopy(acc.address, `addr-${idx}`)}
                        className="ml-2 text-gray-400 hover:text-batik-700 transition-colors"
                        title="Salin Address"
                      >
                        {copiedKey === `addr-${idx}` ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">
                      Private Key (Import ke MetaMask):
                    </div>
                    <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border border-gray-200 font-mono text-xs text-gray-700">
                      <span className="truncate">{acc.privateKey}</span>
                      <button
                        onClick={() => handleCopy(acc.privateKey, `pk-${idx}`)}
                        className="ml-2 px-2 py-0.5 bg-batik-gold/15 text-batik-800 rounded font-sans text-xs font-medium hover:bg-batik-gold/30 transition-colors flex items-center space-x-1"
                        title="Salin Private Key"
                      >
                        {copiedKey === `pk-${idx}` ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin PK</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-200 space-y-1.5">
            <div>
              💡 <span className="font-semibold text-gray-700">Cara Import ke MetaMask:</span> Buka MetaMask &rarr; Klik menu Akun &rarr; Pilih "Add account or hardware wallet" &rarr; Pilih "Import account" &rarr; Tempelkan Private Key di atas.
            </div>
            <div className="pt-1.5 border-t border-gray-200 text-amber-800">
              ⚡ <span className="font-semibold">Tips Mengatasi Error "Nonce too high" saat Node di-restart:</span> Buka MetaMask &rarr; Pengaturan (Settings) &rarr; Lanjutan (Advanced) &rarr; Klik <b>"Bersihkan data tab aktivitas" (Clear activity tab data / Reset Account)</b>.
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-batik-900 text-white rounded-xl text-xs font-medium hover:bg-batik-800 transition-colors shadow-sm"
          >
            Mengerti & Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
