"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  connectWallet,
  switchToHardhatNetwork,
  formatAddress,
  HARDHAT_CHAIN_ID,
  getReadOnlyContract,
} from "../lib/web3";
import DevAccountsModal from "./DevAccountsModal";
import {
  ShieldCheck,
  Sparkles,
  Wallet,
  CheckCircle2,
  AlertTriangle,
  Menu,
  X,
  FileBadge2,
  KeyRound,
  ExternalLink,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState(null);
  const [isVerifier, setIsVerifier] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showDevModal, setShowDevModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [walletAlert, setWalletAlert] = useState("");

  // Periksa koneksi awal secara diam-diam
  useEffect(() => {
    async function checkExistingConnection() {
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: "eth_accounts" });
          if (accounts && accounts.length > 0) {
            setAccount(accounts[0]);
            const currentChain = await window.ethereum.request({ method: "eth_chainId" });
            const numericChain = parseInt(currentChain, 16);
            setChainId(numericChain);
            checkVerifierStatus(accounts[0]);
          }

          // Listener pergantian akun di MetaMask
          window.ethereum.on("accountsChanged", (newAccounts) => {
            if (newAccounts && newAccounts.length > 0) {
              setAccount(newAccounts[0]);
              checkVerifierStatus(newAccounts[0]);
            } else {
              setAccount("");
              setIsVerifier(false);
            }
          });

          // Listener pergantian jaringan di MetaMask
          window.ethereum.on("chainChanged", (newChainId) => {
            setChainId(parseInt(newChainId, 16));
          });
        } catch (err) {
          console.warn("Gagal membaca koneksi awal:", err);
        }
      }
    }
    checkExistingConnection();
  }, []);

  async function checkVerifierStatus(userAddress) {
    if (!userAddress) return;
    try {
      const contract = getReadOnlyContract();
      const status = await contract.isVerifier(userAddress);
      setIsVerifier(status);
    } catch {
      setIsVerifier(false);
    }
  }

  const handleConnect = async () => {
    setIsConnecting(true);
    setWalletAlert("");

    try {
      const res = await connectWallet();
      setAccount(res.address);
      setChainId(res.chainId);
      await checkVerifierStatus(res.address);

      // Jika jaringan belum Hardhat (31337), minta beralih
      if (!res.isCorrectNetwork) {
        try {
          await switchToHardhatNetwork();
        } catch (switchErr) {
          console.warn("Gagal otomatis berpindah jaringan:", switchErr);
        }
      }
    } catch (err) {
      console.error("Koneksi wallet gagal:", err);
      setWalletAlert(err.message || "Gagal menghubungkan dompet Web3.");
      setTimeout(() => setWalletAlert(""), 6000);
    } finally {
      setIsConnecting(false);
    }
  };

  const navLinks = [
    { name: "Cek Keaslian", href: "/", icon: ShieldCheck },
    { name: "Registrasi Pengrajin", href: "/artisan", icon: Sparkles },
    { name: "Verifikator Komunitas", href: "/verifier", icon: FileBadge2 },
  ];

  const isCorrectNetwork = chainId === HARDHAT_CHAIN_ID;

  return (
    <>
      {/* Alert Banner jika ada kendala koneksi */}
      {walletAlert && (
        <div className="bg-amber-500 text-white px-4 py-2.5 text-xs text-center font-medium flex items-center justify-center space-x-2 animate-fadeIn z-50">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{walletAlert}</span>
          <button
            onClick={() => setWalletAlert("")}
            className="ml-3 underline text-[11px] font-bold"
          >
            Tutup
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-batik-200/60 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-batik-900 via-batik-700 to-batik-gold p-0.5 shadow-md group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-batik-900 rounded-[10px] flex items-center justify-center text-batik-gold">
                  <ShieldCheck className="w-6 h-6" />
                </div>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center space-x-1.5">
                  <span className="font-extrabold text-xl tracking-tight text-batik-900">
                    Trace<span className="text-batik-gold">Batik</span>
                  </span>
                  <span className="text-[10px] font-semibold bg-batik-gold/15 text-batik-800 px-1.5 py-0.5 rounded uppercase tracking-wider">
                    dApp
                  </span>
                </div>
                <span className="text-[11px] text-gray-500 font-medium hidden sm:inline">
                  Verifikasi Keaslian Batik Nusantara & Pengetahuan Lokal
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-batik-900 text-white shadow-sm"
                        : "text-gray-600 hover:text-batik-900 hover:bg-batik-100/60"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Side: Dev Guide & Wallet Button */}
            <div className="hidden md:flex items-center space-x-3">
              {/* Petunjuk Akun Evaluasi */}
              <button
                onClick={() => setShowDevModal(true)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/80 hover:bg-amber-100 transition-colors"
                title="Panduan Akun Hardhat untuk Evaluasi"
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                <span>Akun Demo Evaluasi</span>
              </button>

              {/* Wallet Connection */}
              {account ? (
                <div className="flex items-center space-x-2">
                  {/* Network Indicator */}
                  {isCorrectNetwork ? (
                    <span className="flex items-center space-x-1.5 text-[11px] font-medium bg-emerald-50 text-emerald-700 px-2.5 py-1.5 rounded-xl border border-emerald-200">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>Hardhat (31337)</span>
                    </span>
                  ) : (
                    <button
                      onClick={switchToHardhatNetwork}
                      className="flex items-center space-x-1 text-[11px] font-bold bg-rose-50 text-rose-700 px-2.5 py-1.5 rounded-xl border border-rose-300 hover:bg-rose-100 transition-colors animate-pulse"
                      title="Klik untuk beralih ke Hardhat Localhost (31337)"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                      <span>Pindah ke 31337</span>
                    </button>
                  )}

                  {/* Account Badge */}
                  <div className="flex items-center space-x-1.5 bg-batik-50 border border-batik-200 px-3 py-1.5 rounded-xl font-mono text-xs text-batik-900 shadow-xs">
                    <div className="w-2 h-2 rounded-full bg-batik-gold"></div>
                    <span className="font-semibold">{formatAddress(account)}</span>
                    {isVerifier && (
                      <span className="ml-1 text-[10px] font-sans font-bold bg-batik-gold text-white px-1.5 py-0.2 rounded">
                        Verifikator
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-batik-900 to-batik-800 text-white shadow-sm hover:from-batik-800 hover:to-batik-700 active:scale-95 transition-all"
                >
                  <Wallet className="w-4 h-4 text-batik-gold" />
                  <span>{isConnecting ? "Membuka MetaMask..." : "Hubungkan Dompet"}</span>
                </button>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex md:hidden items-center space-x-2">
              <button
                onClick={() => setShowDevModal(true)}
                className="p-2 text-amber-700 hover:bg-amber-50 rounded-lg"
                title="Akun Demo"
              >
                <KeyRound className="w-5 h-5" />
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-batik-900 hover:bg-batik-100 rounded-lg transition-colors"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-batik-200 bg-white/98 backdrop-blur-md px-4 pt-3 pb-5 space-y-3">
            <div className="space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-semibold ${
                      isActive
                        ? "bg-batik-900 text-white"
                        : "text-gray-700 hover:bg-batik-50"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-3 border-t border-batik-100">
              {account ? (
                <div className="space-y-2">
                  <div className="p-3 bg-batik-50 rounded-xl border border-batik-200">
                    <div className="text-[11px] text-gray-500 mb-1">Dompet Terhubung:</div>
                    <div className="font-mono text-xs font-bold text-batik-900 break-all">
                      {account}
                    </div>
                    {isVerifier && (
                      <span className="inline-block mt-2 text-[10px] font-sans font-bold bg-batik-gold text-white px-2 py-0.5 rounded">
                        Peran: Verifikator Berwenang
                      </span>
                    )}
                  </div>
                  {!isCorrectNetwork && (
                    <button
                      onClick={switchToHardhatNetwork}
                      className="w-full py-2 bg-rose-600 text-white rounded-xl text-xs font-semibold"
                    >
                      Beralih ke Hardhat Localhost (31337)
                    </button>
                  )}
                </div>
              ) : (
                <button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className="w-full flex items-center justify-center space-x-2 py-3 bg-batik-900 text-white rounded-xl text-sm font-semibold"
                >
                  <Wallet className="w-4 h-4 text-batik-gold" />
                  <span>{isConnecting ? "Membuka MetaMask..." : "Hubungkan Dompet Web3"}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Dev Accounts Modal */}
      <DevAccountsModal
        isOpen={showDevModal}
        onClose={() => setShowDevModal(false)}
      />
    </>
  );
}
