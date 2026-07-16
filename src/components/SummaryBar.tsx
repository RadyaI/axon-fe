import { ResolvedSeat } from "@/types/engagement";
import { isUrgentStatus } from "@/lib/engagement-utils";

interface SummaryBarProps {
  seats: ResolvedSeat[];
  sessionActive: boolean;
}

export default function SummaryBar({ seats, sessionActive }: SummaryBarProps) {
  // HANYA kursi live yang dihitung ke status Fokus/Netral/Perlu Perhatian
  const liveSeats = seats.filter((s) => s.kind === "live");

  const focused = liveSeats.filter((s) => s.data?.status === "Focused").length;
  const neutral = liveSeats.filter((s) => s.data?.status === "Neutral").length;
  const urgent = liveSeats.filter((s) => s.data && isUrgentStatus(s.data.status)).length;

  const disconnected = seats.filter((s) => s.kind === "stale").length;
  const installed = seats.filter((s) => s.kind !== "no-camera").length;

  return (
    <div className="w-full rounded-xl bg-slate-900 text-white px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between shadow-md flex-wrap gap-2">
      <div className="flex items-center gap-3">
        <span
          className={`h-3 w-3 rounded-full ${
            sessionActive ? "bg-emerald-400 animate-pulse" : "bg-gray-500"
          }`}
        />
        <span className="text-xs sm:text-sm font-medium text-slate-300">
          {sessionActive ? "Sesi Aktif" : "Sesi Tidak Aktif"}
        </span>
      </div>

      {sessionActive ? (
        <div className="flex items-center gap-3 sm:gap-6 text-sm sm:text-lg font-bold flex-wrap">
          <span className="text-emerald-400">{focused} Fokus</span>
          <span className="text-amber-400">{neutral} Netral</span>
          <span className={urgent > 0 ? "text-red-400" : "text-slate-500"}>
            {urgent} Perlu Perhatian
          </span>
          {disconnected > 0 && (
            <span className="text-slate-500 text-xs sm:text-base font-normal">
              {disconnected} Terputus
            </span>
          )}
        </div>
      ) : (
        <span className="text-sm text-slate-500">Menunggu sesi dimulai...</span>
      )}

      <div className="text-xs sm:text-sm text-slate-400">
        {sessionActive ? `${installed} Kamera Terpasang` : ""}
      </div>
    </div>
  );
}