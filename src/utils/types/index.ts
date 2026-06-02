export interface Match {
  _id: string; // El ID de Mongo
  matchId: number; // TU ID relacional numérico
  group: string;
  date: string;
  time: string;
  stadium: string;
  home: string;
  homeFlag: string;
  away: string;
  awayFlag: string;
  actualHome: number | null;
  actualAway: number | null;
  kickoffAt: string; // Vendrá como string ISO desde la BD (ej. "2026-06-15T16:00:00Z")
}
