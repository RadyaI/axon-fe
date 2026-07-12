"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getEngagementHistory } from "@/lib/api";
import { EngagementData } from "@/types/engagement";
import {
  getStatusColor,
  getStatusLabel,
  formatTimeWIB,
} from "@/lib/engagement-utils";

export default function SeatDetailPage() {
  const params = useParams();
  const kelasId = params.kelasId as string;
  const seatId = params.seatId as string;

  const [history, setHistory] = useState<EngagementData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await getEngagementHistory(seatId, 30);
      setHistory(res.data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Gagal mengambil riwayat");
    } finally {
      setLoading(false);
    }
  }, [seatId]);

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, 5000);
    return () => clearInterval(interval);
  }, [fetchHistory]);

  const latest = history[0] ?? null;

  return (
    <main className="min-h-screen w-full bg-slate-950 px-4 sm:px-6 py-4 sm:py-6">
      <div className="max-w-3xl mx-auto flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link
            href={`/kelas/${kelasId}`}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-lg sm:text-xl font-extrabold text-white">
            Detail Kursi {seatId}
          </h1>
        </div>

        {error && (
          <div className="rounded-lg bg-red-950 border border-red-800 text-red-300 text-sm px-4 py-2">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-slate-500 text-sm py-10 text-center">
            Memuat riwayat...
          </div>
        ) : !latest ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-800 py-16 flex flex-col items-center gap-2">
            <span className="text-slate-500 text-sm">
              Belum ada data untuk kursi ini
            </span>
          </div>
        ) : (
          <>
            {/* Status terkini */}
            <div
              className={`rounded-2xl border-2 ${getStatusColor(latest.status).border} ${getStatusColor(latest.status).bg} p-6 flex flex-col items-center gap-1`}
            >
              <span className="text-xs uppercase tracking-wide text-slate-500">
                Status Saat Ini
              </span>
              <span
                className={`text-3xl font-extrabold ${getStatusColor(latest.status).text}`}
              >
                {getStatusLabel(latest.status)}
              </span>
              <span className="text-xs text-slate-400 mt-1">
                Terakhir update {formatTimeWIB(latest.timestamp)}
              </span>
            </div>

            {/* Info tambahan / debug (emotion, confidence, ear, yaw) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <InfoBox label="Emosi" value={latest.emotion} />
              <InfoBox
                label="Confidence"
                value={`${Math.round(latest.confidence * 100)}%`}
              />
              <InfoBox
                label="EAR (mata)"
                value={latest.ear !== null ? latest.ear.toFixed(3) : "-"}
              />
              <InfoBox
                label="Yaw (kepala)"
                value={latest.yaw !== null ? `${latest.yaw.toFixed(1)}°` : "-"}
              />
            </div>

            {/* Timeline riwayat */}
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-slate-300">
                Riwayat Terbaru
              </span>
              <div className="flex flex-col gap-1.5 max-h-[50vh] overflow-y-auto pr-1">
                {history.map((entry, idx) => {
                  const colors = getStatusColor(entry.status);
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3 bg-slate-900 rounded-lg px-3 py-2"
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full shrink-0 ${colors.text.replace("text-", "bg-")}`}
                      />
                      <span className="text-xs text-slate-500 w-16 shrink-0">
                        {formatTimeWIB(entry.timestamp)}
                      </span>
                      <span className={`text-sm font-medium ${colors.text}`}>
                        {getStatusLabel(entry.status)}
                      </span>
                      <span className="text-xs text-slate-600 ml-auto">
                        {entry.engagement_score}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-900 rounded-xl px-4 py-3 flex flex-col gap-1">
      <span className="text-[11px] uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <span className="text-sm font-semibold text-white">{value}</span>
    </div>
  );
}