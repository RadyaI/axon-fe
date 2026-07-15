import Link from "next/link";
import {
  CheckCircle2,
  Minus,
  AlertTriangle,
  Moon,
  EyeOff,
  UserX,
  WifiOff,
  Camera,
} from "lucide-react";
import { ResolvedSeat, EngagementStatus } from "@/types/engagement";
import {
  getDisplayScore,
  getStatusColor,
  getStatusLabel,
  isUrgentStatus,
  formatSecondsAgo,
  isAging,
} from "@/lib/engagement-utils";

interface SeatCardProps {
  seat: ResolvedSeat;
  kelasId: string;
}

const STATUS_ICON: Record<EngagementStatus, typeof CheckCircle2> = {
  Focused: CheckCircle2,
  Neutral: Minus,
  "Need Attention": AlertTriangle,
  Drowsy: Moon,
  Distracted: EyeOff,
  "No Face Detected": UserX,
};

export default function SeatCard({ seat, kelasId }: SeatCardProps) {
  const { id, kind, data } = seat;

  // State 1: Belum ada kamera terpasang sama sekali di kursi ini
  if (kind === "no-camera") {
    return (
      <div className="h-full rounded-xl border-2 border-dashed border-slate-800 bg-slate-900/40 flex flex-col items-center justify-center gap-1.5">
        <Camera size={18} className="text-slate-700" />
        <span className="text-[11px] font-semibold text-slate-700">{id}</span>
      </div>
    );
  }

  // State 2: Kamera nyala, belum pernah kirim data
  if (kind === "no-data") {
    return (
      <div className="h-full rounded-xl border-2 border-dashed border-slate-700 bg-slate-900 flex flex-col items-center justify-center gap-1.5">
        <span className="text-sm font-bold text-slate-500">{id}</span>
        <span className="text-[11px] text-slate-600 text-center px-1">
          Tidak Ada Data
        </span>
      </div>
    );
  }

  if (!data) return null; // safety, gak akan kejadian untuk kind live/stale

  // State 3: Data basi (>1 menit gak ada update) -> kemungkinan disconnect
  if (kind === "stale") {
    return (
      <Link
        href={`/kelas/${kelasId}/seat/${id}`}
        className="h-full rounded-xl border-2 border-slate-700 bg-slate-900/70 flex flex-col items-center justify-center gap-1 opacity-60 hover:opacity-80 transition-opacity"
      >
        <WifiOff size={18} className="text-slate-500" />
        <span className="text-sm font-bold text-slate-400">{id}</span>
        <span className="text-[11px] text-slate-500">Terputus</span>
        <span className="text-[10px] text-slate-600">
          {seat.secondsAgo !== null ? formatSecondsAgo(seat.secondsAgo) : ""}
        </span>
      </Link>
    );
  }

  // State 4: Live — data fresh atau agak lama (aging)
  const colors = getStatusColor(data.status);
  const displayScore = getDisplayScore(data.engagement_score, data.status);
  const label = getStatusLabel(data.status);
  const urgent = isUrgentStatus(data.status);
  const Icon = STATUS_ICON[data.status];
  const aging = seat.secondsAgo !== null && isAging(seat.secondsAgo);

  return (
    <Link
      href={`/kelas/${kelasId}/seat/${id}`}
      className={`h-full rounded-xl border-2 ${colors.border} ${colors.bg} flex flex-col items-center justify-center gap-1 px-2 py-2 transition-transform hover:scale-[1.03] ${
        urgent ? "shadow-md" : ""
      } ${aging ? "opacity-70" : ""}`}
    >
      <Icon
        size={20}
        className={`${colors.text} ${urgent ? "animate-pulse" : ""}`}
        strokeWidth={2.5}
      />
      <span className={`text-[11px] font-bold ${colors.text} opacity-70`}>
        {id}
      </span>
      <span
        className={`text-xs sm:text-sm font-extrabold text-center leading-tight ${colors.text}`}
      >
        {label}
      </span>

      {aging && (
        <span className="text-[9px] text-slate-500">
          {seat.secondsAgo !== null ? formatSecondsAgo(seat.secondsAgo) : ""}
        </span>
      )}

      <div className="w-full max-w-[60px] h-1.5 rounded-full bg-white/50 overflow-hidden mt-0.5">
        <div
          className={`h-full rounded-full ${colors.text.replace("text-", "bg-")}`}
          style={{ width: `${displayScore}%` }}
        />
      </div>
    </Link>
  );
}