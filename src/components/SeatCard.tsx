import Link from "next/link";
import { SeatSnapshot } from "@/types/engagement";
import {
  getDisplayScore,
  getStatusColor,
  getStatusLabel,
  isUrgentStatus,
  formatTimeWIB,
} from "@/lib/engagement-utils";

interface SeatCardProps {
  seat: SeatSnapshot;
  kelasId: string;
}

export default function SeatCard({ seat, kelasId }: SeatCardProps) {
  const { seat: seatId, data } = seat;

  // Kondisi: belum pernah ada data sama sekali
  if (!data) {
    return (
      <div className="h-full rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center gap-2">
        <span className="text-2xl font-bold text-gray-400">{seatId}</span>
        <span className="text-sm text-gray-400">Belum ada data</span>
      </div>
    );
  }

  const colors = getStatusColor(data.status);
  const displayScore = getDisplayScore(data.engagement_score, data.status);
  const label = getStatusLabel(data.status);
  const urgent = isUrgentStatus(data.status);

  return (
    <Link
      href={`/kelas/${kelasId}/seat/${seatId}`}
      className={`h-full rounded-2xl border-2 ${colors.border} ${colors.bg} flex flex-col items-center justify-center gap-2 p-4 transition-transform hover:scale-[1.02] ${
        urgent ? "shadow-lg" : "shadow-sm"
      }`}
    >
      <span className={`text-xl font-bold ${colors.text}`}>{seatId}</span>

      <span
        className={`text-2xl font-extrabold text-center ${colors.text} ${
          urgent ? "animate-pulse" : ""
        }`}
      >
        {label}
      </span>

      <div className="w-full max-w-[120px] h-2 rounded-full bg-white/60 overflow-hidden">
        <div
          className={`h-full rounded-full ${colors.text.replace(
            "text-",
            "bg-"
          )}`}
          style={{ width: `${displayScore}%` }}
        />
      </div>
      <span className={`text-xs ${colors.text} opacity-70`}>
        {displayScore}%
      </span>

      <span className="text-[11px] text-gray-400 mt-1">
        {formatTimeWIB(data.timestamp)}
      </span>
    </Link>
  );
}