export type SeatId = string; // dulu union literal "A1"-"A5", sekarang general string karena udah 30 kursi

export type EngagementStatus =
  | "Focused"
  | "Neutral"
  | "Need Attention"
  | "Drowsy"
  | "Distracted"
  | "No Face Detected";

export interface EngagementData {
  seat: SeatId;
  emotion: string;
  confidence: number;
  ear: number | null;
  yaw: number | null;
  engagement_score: number;
  status: EngagementStatus;
  timestamp: string;
}

export interface SeatSnapshot {
  seat: SeatId;
  data: EngagementData | null;
}

export interface LatestEngagementResponse {
  data: SeatSnapshot[];
}

export interface EngagementHistoryResponse {
  count: number;
  data: EngagementData[];
}

export interface SessionStatusResponse {
  active: boolean;
}

// --- Tipe baru: hasil olahan frontend, gabungan layout + data API + freshness ---
export type SeatDisplayKind = "no-camera" | "no-data" | "stale" | "live";

export interface ResolvedSeat {
  id: SeatId;
  row: number;
  col: number;
  kind: SeatDisplayKind;
  data: EngagementData | null;
  secondsAgo: number | null;
}