import { SeatId } from "@/types/engagement";

export interface SeatLayoutItem {
  id: SeatId;
  row: number; // 1 = paling depan (deket papan tulis)
  col: number; // 1 = paling kiri
}

// Layout default 5 baris x 6 kolom = 30 kursi.
// Ganti array ini nanti kalau ada denah kelas asli (baris/kolom bisa gak simetris per kelas).
const ROWS = ["A", "B", "C", "D", "E"];
const COLS = 6;

export const SEAT_LAYOUT: SeatLayoutItem[] = ROWS.flatMap((rowLabel, rowIdx) =>
  Array.from({ length: COLS }, (_, colIdx) => ({
    id: `${rowLabel}${colIdx + 1}` as SeatId,
    row: rowIdx + 1,
    col: colIdx + 1,
  }))
);

export const TOTAL_ROWS = ROWS.length;
export const TOTAL_COLS = COLS;