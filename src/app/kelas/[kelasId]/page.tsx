"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getLatestEngagement, getSessionStatus } from "@/lib/api";
import { ResolvedSeat } from "@/types/engagement";
import { SEAT_LAYOUT, TOTAL_ROWS, TOTAL_COLS } from "@/lib/seat-layout";
import { resolveSeats } from "@/lib/engagement-utils";
import SummaryBar from "@/components/SummaryBar";
import SeatCard from "@/components/SeatCard";
import SessionControls from "@/components/SessionControls";

const POLL_INTERVAL = 4000;
const SESSION_CHECK_INTERVAL = 4000;

export default function KelasDashboardPage() {
  const params = useParams();
  const kelasId = params.kelasId as string;

  const [seats, setSeats] = useState<ResolvedSeat[]>(
    resolveSeats(SEAT_LAYOUT, [])
  );
  const [sessionActive, setSessionActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sessionActiveRef = useRef(sessionActive);
  sessionActiveRef.current = sessionActive;

  const fetchEngagement = useCallback(async () => {
    try {
      const latest = await getLatestEngagement();
      setSeats(resolveSeats(SEAT_LAYOUT, latest.data));
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Gagal mengambil data dari server");
    } finally {
      setLoading(false);
    }
  }, []);

  const checkSession = useCallback(async () => {
    try {
      const session = await getSessionStatus();
      setSessionActive(session.active);

      if (session.active && !sessionActiveRef.current) {
        fetchEngagement();
      }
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
      <div className="flex items-center justify-between px-4 sm:px-6 py-2.5 sm:py-3 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/kelas" className="text-slate-400 hover:text-white transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-base sm:text-xl font-extrabold text-white">
            Kelas {kelasId}
          </h1>
        </div>
        <SessionControls active={sessionActive} onChange={setSessionActive} />
      </div>

      {/* Summary bar */}
      <div className="px-4 sm:px-6 shrink-0">
        <SummaryBar seats={seats} sessionActive={sessionActive} />
      </div>

      {error && (
        <div className="mx-4 sm:mx-6 mt-2 rounded-lg bg-red-950 border border-red-800 text-red-300 text-xs px-4 py-1.5 shrink-0">
          {error} — mencoba lagi otomatis...
        </div>
      )}

      {/* Area kelas */}
      <div className="flex-1 min-h-0 px-4 sm:px-6 py-2.5 sm:py-3 flex flex-col">
        {loading ? (
          <div className="h-full flex items-center justify-center text-slate-500 text-sm">
            Memuat data kelas...
          </div>
        ) : !sessionActive ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-center">
            <span className="text-slate-400 text-lg font-semibold">Sesi belum dimulai</span>
            <span className="text-slate-600 text-sm">
              Klik &quot;Mulai Sesi&quot; untuk mulai memantau kelas
            </span>
          </div>
        ) : (
          <>
            {/* Indikator papan tulis - orientasi spasial */}
            <div className="shrink-0 mb-2 flex items-center justify-center">
              <div className="px-6 py-1 rounded-full bg-slate-800 text-slate-400 text-[10px] sm:text-xs font-semibold tracking-widest uppercase">
                Papan Tulis
              </div>
            </div>

            {/* Grid kursi sesuai denah baris/kolom */}
            <div
              className="flex-1 min-h-0 grid gap-1.5 sm:gap-2.5"
              style={{
                gridTemplateRows: `repeat(${TOTAL_ROWS}, 1fr)`,
                gridTemplateColumns: `repeat(${TOTAL_COLS}, 1fr)`,
              }}
            >
              {seats.map((seat) => (
                <div
                  key={seat.id}
                  style={{ gridRow: seat.row, gridColumn: seat.col }}
                >
                  <SeatCard seat={seat} kelasId={kelasId} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}