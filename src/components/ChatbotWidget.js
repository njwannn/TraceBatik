"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  MessageCircle,
  X,
  Send,
  Headset,
  RotateCcw,
  Sparkles,
  User,
} from "lucide-react";

const INITIAL_MESSAGE = {
  id: "welcome",
  role: "assistant",
  content:
    "Halo! Selamat datang di **TraceBatik**. Saya asisten Customer Service siap membantu Anda seputar verifikasi keaslian batik, pendaftaran karya di `/artisan`, kurasi `/verifier`, maupun kendala MetaMask.",
};

const QUICK_QUESTIONS = [
  "Bagaimana cara cek keaslian batik?",
  "Apa saja 5 indikator batik asli?",
  "Cara daftar karya di /artisan?",
  "Kenapa muncul error Nonce di MetaMask?",
];

/**
 * Merender teks sederhana dengan dukungan **bold** dan `code` inline.
 */
function FormattedText({ text }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, lineIdx) => {
        if (!line.trim()) return <div key={lineIdx} className="h-1" />;
        const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
        return (
          <p key={lineIdx} className="break-words">
            {tokens.map((token, idx) => {
              if (token.startsWith("**") && token.endsWith("**")) {
                return (
                  <strong key={idx} className="font-semibold">
                    {token.slice(2, -2)}
                  </strong>
                );
              }
              if (token.startsWith("`") && token.endsWith("`")) {
                return (
                  <code
                    key={idx}
                    className="px-1 py-0.5 rounded bg-black/10 font-mono text-[11px]"
                  >
                    {token.slice(1, -1)}
                  </code>
                );
              }
              return <React.Fragment key={idx}>{token}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}

/**
 * Widget Chatbot Pop-up Bulat di pojok kanan bawah seperti Customer Service.
 */
export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      inputRef.current?.focus();
    }
  }, [messages, isOpen, isLoading]);

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? inputValue).trim();
    if (!trimmed || isLoading) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInputValue("");
    setIsLoading(true);

    try {
      const apiMessages = nextMessages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mendapatkan balasan dari server.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: `Maaf, terjadi gangguan saat menghubungi asisten: ${err.message}. Silakan coba beberapa saat lagi.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setInputValue("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Jendela Pop-up Chat */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Customer Service TraceBatik"
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[370px] h-[500px] max-h-[75vh] bg-white rounded-2xl shadow-2xl border border-batik-200 flex flex-col overflow-hidden"
        >
          {/* Header CS */}
          <div className="bg-gradient-to-r from-batik-900 via-batik-soga to-batik-indigo text-white px-4 py-3.5 flex items-center justify-between border-b border-batik-gold/30">
            <div className="flex items-center space-x-3">
              <div className="relative w-10 h-10 rounded-full bg-batik-gold/20 border border-batik-gold/60 flex items-center justify-center">
                <Headset className="w-5 h-5 text-batik-gold-light" />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-batik-900 rounded-full" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <h3 className="font-bold text-sm tracking-wide">CS TraceBatik</h3>
                  <Sparkles className="w-3.5 h-3.5 text-batik-gold-light" />
                </div>
                <p className="text-[11px] text-batik-200 flex items-center space-x-1">
                  <span>Online • Asisten Verifikasi Batik</span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={handleReset}
                title="Mulai Ulang Percakapan"
                className="p-1.5 rounded-lg text-batik-200 hover:text-white hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Tutup Chat"
                className="p-1.5 rounded-lg text-batik-200 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Area Pesan */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-batik-50/60">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-end space-x-2 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-full bg-batik-900 text-batik-gold-light flex items-center justify-center flex-shrink-0 shadow-sm">
                      <Headset className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs shadow-sm ${
                      isUser
                        ? "bg-batik-900 text-white rounded-br-sm"
                        : "bg-white text-gray-800 border border-batik-200 rounded-bl-sm"
                    }`}
                  >
                    <FormattedText text={msg.content} />
                  </div>

                  {isUser && (
                    <div className="w-7 h-7 rounded-full bg-batik-gold/20 text-batik-900 flex items-center justify-center flex-shrink-0">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Pertanyaan Cepat di Awal */}
            {messages.length === 1 && !isLoading && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-1">
                  Pertanyaan Populer:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_QUESTIONS.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="text-left text-[11px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-batik-100 text-batik-900 border border-batik-200 transition-colors shadow-xs"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Indikator Mengetik */}
            {isLoading && (
              <div className="flex items-end space-x-2 justify-start">
                <div className="w-7 h-7 rounded-full bg-batik-900 text-batik-gold-light flex items-center justify-center flex-shrink-0">
                  <Headset className="w-3.5 h-3.5" />
                </div>
                <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-white border border-batik-200 flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 bg-batik-500 rounded-full animate-bounce" />
                  <span
                    className="w-1.5 h-1.5 bg-batik-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.15s" }}
                  />
                  <span
                    className="w-1.5 h-1.5 bg-batik-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.3s" }}
                  />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-batik-200 flex items-center space-x-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Tulis pertanyaan Anda..."
              disabled={isLoading}
              className="flex-1 px-3.5 py-2 rounded-xl border border-batik-200 bg-batik-50/50 text-xs text-gray-800 focus:outline-none focus:border-batik-gold focus:bg-white transition-colors disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              aria-label="Kirim pesan"
              className="w-9 h-9 rounded-xl bg-batik-900 hover:bg-batik-800 text-batik-gold-light flex items-center justify-center transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Tombol Bulat Pop-up Customer Service */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Tutup Customer Service" : "Buka Customer Service TraceBatik"}
        title="Asisten Customer Service TraceBatik"
        className="group relative w-14 h-14 rounded-full bg-gradient-to-br from-batik-900 via-batik-soga to-batik-indigo text-batik-gold-light shadow-xl border-2 border-batik-gold/80 flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-200"
      >
        {isOpen ? (
          <X className="w-6 h-6 transition-transform duration-200" />
        ) : (
          <MessageCircle className="w-6 h-6 transition-transform duration-200 group-hover:scale-110" />
        )}

        {/* Indikator Online */}
        {!isOpen && (
          <span className="absolute top-0 right-0 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white" />
          </span>
        )}
      </button>
    </div>
  );
}
