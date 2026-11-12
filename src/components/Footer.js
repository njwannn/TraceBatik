"use client";

import React from "react";
import { CONTRACT_ADDRESS, HARDHAT_CHAIN_ID } from "../lib/web3";
import { Shield, Sparkles, ExternalLink, Code2, Cpu, Award } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-batik-900 text-batik-200 border-t border-batik-800 mt-20 pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-batik-gold/20 flex items-center justify-center text-batik-gold">
                <Shield className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                Trace<span className="text-batik-gold">Batik</span>
              </span>
            </div>
            <p className="text-xs text-batik-300 leading-relaxed max-w-md">
              Sistem Verifikasi Keaslian Produk Lokal (Batik) Berbasis Blockchain Lokal &
              Pengetahuan Lokal (Local Indigenous Knowledge). Melindungi warisan budaya takbenda
              Indonesia dari klaim palsu dan pemalsuan tekstil printing tiruan.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-batik-800 text-batik-gold border border-batik-700">
                <Cpu className="w-3 h-3" />
                <span>Next.js 14 App Router</span>
              </span>
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-batik-800 text-batik-gold border border-batik-700">
                <Code2 className="w-3 h-3" />
                <span>Solidity & Hardhat</span>
              </span>
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-batik-800 text-batik-gold border border-batik-700">
                <Award className="w-3 h-3" />
                <span>Ethers.js v6</span>
              </span>
            </div>
          </div>

          {/* Navigasi Cepat */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Modul Sistem
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="/" className="hover:text-batik-gold transition-colors">
                  Pemindai QR & Verifikasi Konsumen
                </a>
              </li>
              <li>
                <a href="/artisan" className="hover:text-batik-gold transition-colors">
                  Portal Registrasi Pengrajin (Minting)
                </a>
              </li>
              <li>
                <a href="/verifier" className="hover:text-batik-gold transition-colors">
                  Portal Kurator & Verifikator Komunitas
                </a>
              </li>
            </ul>
          </div>

          {/* On-Chain Ledger Status */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Informasi Ledger On-Chain
            </h4>
            <div className="space-y-2 text-xs font-mono">
              <div>
                <span className="text-gray-400 block text-[10px]">Alamat Kontrak BatikRegistry:</span>
                <span className="text-batik-gold break-all text-[11px]">{CONTRACT_ADDRESS}</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">Local Chain ID:</span>
                <span className="text-white text-[11px]">{HARDHAT_CHAIN_ID} (Hardhat Node)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-batik-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-batik-400">
          <p>© {new Date().getFullYear()} TraceBatik — Proyek Praktikum Blockchain & Pengetahuan Lokal.</p>
          <p className="mt-2 sm:mt-0">Dirancang untuk Pelestarian Warisan Budaya Nusantara.</p>
        </div>
      </div>
    </footer>
  );
}
