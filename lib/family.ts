export type Marker = {
  name: string;
  value: number;
  unit: string;
  status: string;
  ref_low: number | null;
  ref_high: number | null;
};
export type Entry = { id: string; memberId: string; at: string; lab: string | null; doctor: string; markers: Marker[] };
export type Member = { id: string; name: string };

export const RETEST_DAYS = 90;