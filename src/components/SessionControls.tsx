"use client";

import { useState } from "react";
import { startSession, stopSession } from "@/lib/api";

interface SessionControlsProps {
  active: boolean;
  onChange: (active: boolean) => void;
}

export default function SessionControls({
  active,
  onChange,
}: SessionControlsProps) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const result = active ? await stopSession() : await startSession();
      onChange(result.active);
    } catch (err) {
      console.error("Gagal ubah status sesi:", err);
      alert("Gagal menghubungi server. Cek koneksi backend.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`px-5 py-2.5 rounded-xl font-semibold text-white transition-colors ${
        active
          ? "bg-red-600 hover:bg-red-700"
          : "bg-emerald-600 hover:bg-emerald-700"
      } ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
    >
      {loading ? "Memproses..." : active ? "Selesai Sesi" : "Mulai Sesi"}
    </button>
  );
}