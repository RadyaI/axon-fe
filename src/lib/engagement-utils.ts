import { EngagementStatus } from "@/types/engagement";

export function getDisplayScore(
  engagementScore: number,
  status: EngagementStatus
): number {
  if (status === "Drowsy" || status === "Distracted") {
    return Math.min(engagementScore, 30);
  }
  return engagementScore;
}

const STATUS_PRIORITY: Record<EngagementStatus, number> = {
  Drowsy: 0,
  Distracted: 1,
  "Need Attention": 2,
  "No Face Detected": 3,
  Neutral: 4,
  Focused: 5,
};

export function getStatusPriority(status: EngagementStatus): number {
  return STATUS_PRIORITY[status];
}

export function isUrgentStatus(status: EngagementStatus): boolean {
  return (
    status === "Drowsy" ||
    status === "Distracted" ||
    status === "Need Attention"
  );
}

interface StatusColorSet {
  bg: string;
  border: string;
  text: string;
  badge: string;
}

export function getStatusColor(status: EngagementStatus): StatusColorSet {
  const colors: Record<EngagementStatus, StatusColorSet> = {
    Focused: {
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      text: "text-emerald-700",
      badge: "bg-emerald-100 text-emerald-800",
    },
    Neutral: {
      bg: "bg-amber-50",
      border: "border-amber-200",
      text: "text-amber-700",
      badge: "bg-amber-100 text-amber-800",
    },
    "Need Attention": {
      bg: "bg-orange-100",
      border: "border-orange-400",
      text: "text-orange-800",
      badge: "bg-orange-200 text-orange-900",
    },
    Drowsy: {
      bg: "bg-red-100",
      border: "border-red-500",
      text: "text-red-800",
      badge: "bg-red-200 text-red-900",
    },
    Distracted: {
      bg: "bg-rose-100",
      border: "border-rose-400",
      text: "text-rose-800",
      badge: "bg-rose-200 text-rose-900",
    },
    "No Face Detected": {
      bg: "bg-gray-100",
      border: "border-gray-300",
      text: "text-gray-500",
      badge: "bg-gray-200 text-gray-700",
    },
  };
  return colors[status];
}

export function getStatusLabel(status: EngagementStatus): string {
  const labels: Record<EngagementStatus, string> = {
    Focused: "Fokus",
    Neutral: "Netral",
    "Need Attention": "Perlu Perhatian",
    Drowsy: "Mengantuk",
    Distracted: "Tidak Fokus",
    "No Face Detected": "Tidak Terdeteksi",
  };
  return labels[status];
}

export function formatTimeWIB(isoUtc: string): string {
  const date = new Date(isoUtc);
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

import { EngagementData, ResolvedSeat, SeatSnapshot } from "@/types/engagement";
import { SeatLayoutItem } from "@/lib/seat-layout";

const FRESH_THRESHOLD_SEC = 15;
const STALE_THRESHOLD_SEC = 60;

export function getSecondsAgo(isoUtc: string): number {
  const then = new Date(isoUtc).getTime();
  const now = Date.now();
  return Math.floor((now - then) / 1000);
}

export function formatSecondsAgo(seconds: number): string {
  if (seconds < 60) return `${seconds}d lalu`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}mnt lalu`;
}

// Gabungin config layout kursi + response API -> 1 sumber kebenaran buat render
export function resolveSeats(
  layout: SeatLayoutItem[],
  snapshots: SeatSnapshot[]
): ResolvedSeat[] {
  const snapshotMap = new Map(snapshots.map((s) => [s.seat, s.data]));

  return layout.map((seat) => {
    const data = snapshotMap.get(seat.id);

    // Kursi ini gak ada di response API sama sekali -> belum ada kamera terpasang
    if (data === undefined) {
      return {
        id: seat.id,
        row: seat.row,
        col: seat.col,
        kind: "no-camera",
        data: null,
        secondsAgo: null,
      };
    }

    // Ada di response, tapi data: null -> kamera baru nyala, belum pernah kirim data
    if (data === null) {
      return {
        id: seat.id,
        row: seat.row,
        col: seat.col,
        kind: "no-data",
        data: null,
        secondsAgo: null,
      };
    }

    const secondsAgo = getSecondsAgo(data.timestamp);

    if (secondsAgo > STALE_THRESHOLD_SEC) {
      return {
        id: seat.id,
        row: seat.row,
        col: seat.col,
        kind: "stale",
        data,
        secondsAgo,
      };
    }

    return {
      id: seat.id,
      row: seat.row,
      col: seat.col,
      kind: "live",
      data,
      secondsAgo,
    };
  });
}

export function isAging(secondsAgo: number): boolean {
  return secondsAgo >= FRESH_THRESHOLD_SEC && secondsAgo <= STALE_THRESHOLD_SEC;
}