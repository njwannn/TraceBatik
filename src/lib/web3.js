import { ethers } from "ethers";
import contractAddressData from "../contracts/contract-address.json";
import contractArtifact from "../contracts/BatikRegistry.json";

export const CONTRACT_ADDRESS = contractAddressData.BatikRegistry || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
export const CONTRACT_ABI = contractArtifact.abi;
export const HARDHAT_RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || "http://127.0.0.1:8545";
export const HARDHAT_CHAIN_ID = 31337;
export const HARDHAT_CHAIN_ID_HEX = "0x7a69"; // 31337 in hex

// Default Hardhat Dev Accounts untuk panduan pengujian praktikum
export const HARDHAT_TEST_ACCOUNTS = [
  {
    role: "Verifier / Owner (Deployer)",
    address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    privateKey: "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
    description: "Memiliki hak verifikasi on-chain & digital sign-off produk batik di halaman /verifier.",
  },
  {
    role: "Artisan / Pengrajin 1",
    address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    privateKey: "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d",
    description: "Digunakan untuk mendaftarkan karya batik baru dari sanggar di halaman /artisan.",
  },
  {
    role: "Consumer / Pengguna Umum",
    address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    privateKey: "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a",
    description: "Dapat memindai QR code dan memverifikasi keaslian tanpa batasan.",
  },
];

/**
 * Mendapatkan Provider Read-Only (JsonRpcProvider)
 */
export function getReadOnlyProvider() {
  return new ethers.JsonRpcProvider(HARDHAT_RPC_URL);
}

/**
 * Mendapatkan instance Contract Read-Only
 */
export function getReadOnlyContract() {
  const provider = getReadOnlyProvider();
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
}

/**
 * Mendapatkan Browser Provider & Signer dari window.ethereum (MetaMask)
 */
export async function getSignerContract() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask tidak terdeteksi. Silakan pasang ekstensi MetaMask di browser Anda.");
  }

  const browserProvider = new ethers.BrowserProvider(window.ethereum);
  const signer = await browserProvider.getSigner();
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
}

/**
 * Meminta koneksi wallet MetaMask dengan penanganan error ramah pengguna
 */
export async function connectWallet() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error(
      "Ekstensi MetaMask tidak terdeteksi di browser ini. Silakan pasang ekstensi MetaMask dari metamask.io."
    );
  }

  try {
    const browserProvider = new ethers.BrowserProvider(window.ethereum);
    // Request akses akun
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });

    if (!accounts || accounts.length === 0) {
      throw new Error("Tidak ada akun yang dipilih di MetaMask.");
    }

    const currentChain = await window.ethereum.request({ method: "eth_chainId" });
    const numericChainId = parseInt(currentChain, 16);

    return {
      address: accounts[0],
      chainId: numericChainId,
      isCorrectNetwork: numericChainId === HARDHAT_CHAIN_ID,
    };
  } catch (err) {
    // Error code -32002: Request sudah terbuka di popup ekstensi MetaMask
    if (err.code === -32002 || (err.message && err.message.includes("already pending"))) {
      throw new Error(
        "Permintaan koneksi MetaMask sudah terbuka! Silakan klik ikon rubah MetaMask di pojok kanan atas browser Anda untuk menyetujuinya."
      );
    }
    // Error code 4001: Pengguna menolak koneksi
    if (err.code === 4001) {
      throw new Error("Koneksi dibatalkan. Anda menolak permintaan koneksi di MetaMask.");
    }
    throw err;
  }
}

/**
 * Otomatis beralih atau menambahkan jaringan Hardhat Localhost ke MetaMask
 */
export async function switchToHardhatNetwork() {
  if (typeof window === "undefined" || !window.ethereum) return false;

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: HARDHAT_CHAIN_ID_HEX }],
    });
    return true;
  } catch (switchError) {
    // Tangani jika jaringan belum ditambahkan ke MetaMask
    const isUnrecognized =
      switchError.code === 4902 ||
      switchError?.data?.originalError?.code === 4902 ||
      (switchError.message && switchError.message.toLowerCase().includes("unrecognized"));

    if (isUnrecognized) {
      try {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: HARDHAT_CHAIN_ID_HEX,
              chainName: "Hardhat Localhost (31337)",
              nativeCurrency: {
                name: "Ether",
                symbol: "ETH",
                decimals: 18,
              },
              rpcUrls: [HARDHAT_RPC_URL],
            },
          ],
        });
        return true;
      } catch (addError) {
        console.error("Gagal menambahkan jaringan Hardhat ke MetaMask:", addError);
        throw addError;
      }
    }

    if (switchError.code === 4001) {
      // User menolak berpindah jaringan
      console.warn("User menolak berpindah ke jaringan Hardhat.");
      return false;
    }

    throw switchError;
  }
}

/**
 * Format alamat wallet (0x1234...5678)
 */
export function formatAddress(address) {
  if (!address || address === ethers.ZeroAddress) return "Belum Terverifikasi";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Format timestamp Unix menjadi tanggal & jam lokal Indonesia
 */
export function formatTimestamp(timestamp) {
  if (!timestamp || Number(timestamp) === 0) return "-";
  const num = typeof timestamp === "bigint" ? Number(timestamp) : Number(timestamp);
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "medium",
  }).format(new Date(num * 1000));
}
