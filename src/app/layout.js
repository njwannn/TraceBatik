import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ChatbotWidget from "../components/ChatbotWidget";

export const metadata = {
  title: "TraceBatik - Sistem Verifikasi Keaslian Batik Nusantara Berbasis Blockchain & Pengetahuan Lokal",
  description:
    "Aplikasi Web3 desentralisasi untuk verifikasi keaslian batik tulis dan cap nusantara berbasis Smart Contract Solidity & 5 Indikator Pengetahuan Lokal (Indigenous Knowledge).",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="antialiased flex flex-col min-h-screen text-gray-900 selection:bg-batik-gold/30 selection:text-batik-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <ChatbotWidget />
      </body>
    </html>
  );
}
