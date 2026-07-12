import {
  LatestEngagementResponse,
  EngagementHistoryResponse,
  SessionStatusResponse,
} from "@/types/engagement";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status} on ${path}`);
  }
  return res.json();
}

// Catatan: parameter kelasId belum dipakai backend (belum ada multi-kelas),
// tapi kita tetep terima di sini biar gampang nyambungin nanti kalau backend nambah support-nya.
export function getLatestEngagement(): Promise<LatestEngagementResponse> {
  return apiFetch<LatestEngagementResponse>("/engagement/latest");
}

export function getEngagementHistory(
  seat?: string,
  limit = 50
): Promise<EngagementHistoryResponse> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (seat) params.set("seat", seat);
  return apiFetch<EngagementHistoryResponse>(`/engagement?${params}`);
}

export function getSessionStatus(): Promise<SessionStatusResponse> {
  return apiFetch<SessionStatusResponse>("/session/status");
}

export function startSession(): Promise<SessionStatusResponse> {
  return apiFetch<SessionStatusResponse>("/session/start", { method: "POST" });
}

export function stopSession(): Promise<SessionStatusResponse> {
  return apiFetch<SessionStatusResponse>("/session/stop", { method: "POST" });
}