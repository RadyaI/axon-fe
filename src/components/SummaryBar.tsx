import { SeatSnapshot } from "@/types/engagement";
import { isUrgentStatus } from "@/lib/engagement-utils";

interface SummaryBarProps {
  seats: SeatSnapshot[];
  sessionActive: boolean;
}

export default function SummaryBar({ seats, sessionActive }: SummaryBarProps) {
  const total = seats.length;

  const focused = seats.filter((s) => s.data?.status === "Focused").length;
  const neutral = seats.filter((s) => s.data?.status === "Neutral").length;
  const urgent = seats.filter(
    (s) => s.data && isUrgentStatus(s.data.status)
  ).length;
  const noData = seats.filter((s) => s.data === null).length;

  return (
    <div className="w-full rounded-xl bg-slate-900 text-white px-6 py-4 flex items-center justify-between shadow-md">
      <div className="flex items-center gap-3">
        <span
          className={`h-3 w-3 rounded-full ${
            sessionActive ? "bg-emerald-400 animate-pulse" : "bg-gray-500"
          }`}
        />
        <span className="text-sm font-medium text-slate-300">
          {sessionActive ? "Sesi Aktif" : "Sesi Tidak Aktif"}
        </span>
      </div>

      {sessionActive ? (
        <div className="flex items-center gap-6 text-lg font-bold">
          <span className="text-emerald-400">{focused} Fokus</span>
          <span className="text-amber-400">{neutral} Netral</span>
          <span className={urgent > 0 ? "text-red-400" : "text-slate-500"}>
            {urgent} Perlu Perhatian
          </span>
          {noData > 0 && (
            <span className="text-gray-500 text-base font-normal">
              {noData} Belum Terdeteksi
            </span>
          )}
        </div>
      ) : (
        <span className="text-sm text-slate-500">
          Menunggu sesi dimulai...
        </span>
      )}

      <div className="text-sm text-slate-400">
        {sessionActive ? `${total} Kursi` : ""}
      </div>
    </div>
  );
}