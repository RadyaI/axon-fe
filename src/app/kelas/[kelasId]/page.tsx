"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getLatestEngagement, getSessionStatus } from "@/lib/api";
import { SeatSnapshot } from "@/types/engagement";
import SummaryBar from "@/components/SummaryBar";
import SeatCard from "@/components/SeatCard";
import SessionControls from "@/components/SessionControls";

const POLL_INTERVAL = 4000;
const SESSION_CHECK_INTERVAL = 4000;

export default function KelasDashboardPage() {
  const params = useParams();
  const kelasId = params.kelasId as string;

  const [seats, setSeats] = useState<SeatSnapshot[]>([]);
  const [sessionActive, setSessionActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dipakai biar interval selalu baca nilai sessionActive terbaru
  const sessionActiveRef = useRef(sessionActive);
  sessionActiveRef.current = sessionActive;

  // Fetch data kursi - HANYA jalan kalau sesi aktif
  const fetchEngagement = useCallback(async () => {
    try {
      const latest = await getLatestEngagement();
      setSeats(latest.data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Gagal mengambil data dari server");
    } finally {
      setLoading(false);
    }
  }, []);

  // Cek status sesi - SELALU jalan, ringan, biar tau kapan harus mulai/stop fetch
  const checkSession = useCallback(async () => {
    try {
      const session = await getSessionStatus();
      setSessionActive(session.active);

      // Baru mulai aktif -> langsung fetch data kursi sekali
      if (session.active && !sessionActiveRef.current) {
        fetchEngagement();
      }

      // Sesi gak aktif dan belum ada data sama sekali -> selesai loading juga
      if (!session.active) {
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
    }
  }, [fetchEngagement]);

  useEffect(() => {
    checkSession();
    const sessionInterval = setInterval(checkSession, SESSION_CHECK_INTERVAL);
    return () => clearInterval(sessionInterval);
  }, [checkSession]);

  useEffect(() => {
    if (!sessionActive) return;

    fetchEngagement();
    const dataInterval = setInterval(fetchEngagement, POLL_INTERVAL);
    return () => clearInterval(dataInterval);
  }, [sessionActive, fetchEngagement]);

  return (
    <main className="h-screen w-full bg-slate-950 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/kelas"
            className="text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-base sm:text-xl font-extrabold text-white">
            Kelas {kelasId}
          </h1>
        </div>
        <SessionControls
          initialActive={sessionActive}
          onChange={setSessionActive}
        />
      </div>

      {/* Summary bar */}
      <div className="px-4 sm:px-6 shrink-0">
        <SummaryBar seats={seats} sessionActive={sessionActive} />
      </div>

      {error && (
        <div className="mx-4 sm:mx-6 mt-3 rounded-lg bg-red-950 border border-red-800 text-red-300 text-xs sm:text-sm px-4 py-2 shrink-0">
          {error} — mencoba lagi otomatis...
        </div>
      )}

      {/* Grid kursi */}
      <div className="flex-1 min-h-0 px-4 sm:px-6 py-3 sm:py-4">
        {loading ? (
          <div className="h-full flex items-center justify-center text-slate-500 text-sm">
            Memuat data kelas...
          </div>
        ) : !sessionActive ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-center">
            <span className="text-slate-400 text-lg font-semibold">
              Sesi belum dimulai
            </span>
            <span className="text-slate-600 text-sm">
              Klik &quot;Mulai Sesi&quot; untuk mulai memantau kelas
            </span>
          </div>
        ) : (
          <div className="h-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 auto-rows-fr gap-2.5 sm:gap-4">
            {seats.map((seat) => (
              <SeatCard key={seat.seat} seat={seat} kelasId={kelasId} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}