import { NextResponse } from "next/server";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const PRIMARY_MODEL = "openai/gpt-oss-120b";
const FALLBACK_MODEL = "openai/gpt-oss-20b";

const SYSTEM_PROMPT = `Kamu adalah Asisten Customer Service resmi untuk **TraceBatik**, aplikasi dApp (Decentralized Application) verifikasi keaslian batik nusantara berbasis Blockchain Lokal (Hardhat) dan Pengetahuan Lokal (Local Indigenous Knowledge).

Panduan menjawab:
- Gunakan Bahasa Indonesia yang ramah, sopan, jelas, dan ringkas.
- Bantu pengguna memahami cara kerja TraceBatik, portal yang tersedia, dan kendala teknis Web3/MetaMask.

Informasi akurat tentang sistem TraceBatik:
1. **Portal & Fitur Utama**:
   - **Portal Konsumen (/)**: Konsumen dapat mengecek keaslian batik dengan memasukkan Product ID atau memindai QR Code (kamera atau unggah gambar QR). Konsumen TIDAK wajib memiliki MetaMask atau ETH untuk melihat sertifikat keaslian karena menggunakan Read-Only RPC Provider.
   - **Dashboard Pengrajin (/artisan)**: Pengrajin menghubungkan MetaMask (Akun #1 / Pengrajin) untuk mendaftarkan karya baru ke smart contract \`BatikRegistry.sol\` melalui fungsi \`registerProduct()\`, tersedia preset cepat (Yogyakarta, Solo, Cirebon), lalu otomatis menerbitkan Product ID dan Label QR Code (dapat diunduh PNG atau dicetak).
   - **Dashboard Verifikator (/verifier)**: Kurator/Verifikator berwenang (Akun #0 / Deployer) menguji fisik batik dan melakukan digital sign-off on-chain via \`verifyAndSignProduct()\`.

2. **5 Indikator Pengetahuan Lokal (Indigenous Knowledge)**:
   - **Uji Ketembusan Lilin Malam (Wax Penetration)**: Lilin malam menembus sempurna ke kedua sisi kain (membedakan batik tulis/cap dari tekstil printing satu sisi).
   - **Karakteristik Goresan Canting (Canting Line Fluidity)**: Keluwesan goresan canting tembaga tanpa pola raster/piksel mesin.
   - **Uji Aroma Lilin & Pelorotan (Traditional Wax Aroma)**: Aroma khas lilin lebah liar (kote), gondorukem pinus, dan damar batu pasca-pelorotan.
   - **Kesesuaian Filosofi & Motif Pakem**: Keselarasan ragam hias dengan pakem budaya daerah asalnya (misal: Parang Rusak Barong Yogya, Megamendung Cirebon).
   - **Kualitas Serat & Pewarna Alami**: Menggunakan katun mori primissima / sutra ATBM dengan fiksasi pewarna alami (soga jawa, tingi, indigofera).

3. **Konfigurasi Jaringan & Troubleshooting**:
   - **Jaringan Hardhat Localhost**: RPC URL \`http://127.0.0.1:8545\`, Chain ID \`31337\`, Simbol \`ETH\`.
   - **Error "Nonce too high"**: Terjadi karena node Hardhat di-restart sehingga nonce kembali ke 0 sementara MetaMask masih menyimpan nonce lama. Solusi: Buka MetaMask -> Pengaturan (Settings) -> Lanjutan (Advanced) -> Klik "Bersihkan data tab aktivitas" (Clear activity and nonce data / Reset Account).
   - **Kontrak Belum Ter-deploy**: Jika node Hardhat baru dijalankan ulang, jalankan \`npm run deploy:local\` di terminal kedua agar smart contract aktif kembali.

Jika user bertanya hal di luar TraceBatik atau batik nusantara, tetap bantu dengan ramah namun arahkan kembali ke layanan TraceBatik jika relevan.`;

/**
 * Memanggil Groq Chat Completions API dengan model utama dan cadangan.
 */
async function callGroq(apiKey, messages, model) {
  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      temperature: 0.6,
      max_tokens: 1024,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Groq API error (${response.status})`);
  }

  const rawContent = data?.choices?.[0]?.message?.content || "";
  // Bersihkan blok <think>...</think> bila ada
  return rawContent.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

export async function POST(req) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY belum dikonfigurasi di server (.env.local)." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];

    const sanitizedMessages = rawMessages
      .filter(
        (m) =>
          m &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" &&
          m.content.trim().length > 0
      )
      .slice(-12)
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 2000),
      }));

    if (sanitizedMessages.length === 0) {
      return NextResponse.json(
        { error: "Pesan tidak boleh kosong." },
        { status: 400 }
      );
    }

    let reply = "";
    try {
      reply = await callGroq(apiKey, sanitizedMessages, PRIMARY_MODEL);
    } catch (primaryErr) {
      console.warn("Primary Groq model failed, trying fallback:", primaryErr.message);
      reply = await callGroq(apiKey, sanitizedMessages, FALLBACK_MODEL);
    }

    if (!reply) {
      reply = "Maaf, saya belum dapat menghasilkan jawaban saat ini. Silakan coba tanyakan kembali.";
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chatbot API error:", error);
    return NextResponse.json(
      { error: error.message || "Terjadi kesalahan saat menghubungi layanan AI." },
      { status: 500 }
    );
  }
}
