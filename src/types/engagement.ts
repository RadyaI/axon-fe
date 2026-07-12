export type SeatId = "A1" | "A2" | "A3" | "A4" | "A5";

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
  timestamp: string; // ISO 8601 UTC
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