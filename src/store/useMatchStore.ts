import { create } from "zustand";
import { persist } from "zustand/middleware";
import { INITIAL_MATCHES } from "../utils/mockData";

export interface Match {
  id: number;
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
}

interface MatchState {
  matches: Match[];
  addMatch: (newMatch: Match) => void;
  deleteMatch: (matchId: number) => void;
  updateActualScore: (
    matchId: number,
    field: "actualHome" | "actualAway",
    value: number | null,
  ) => void;
  resetScores: () => void;
}

export const useMatchStore = create<MatchState>()(
  persist(
    (set) => ({
      matches: INITIAL_MATCHES,

      addMatch: (newMatch) =>
        set((state) => ({
          matches: [...state.matches, newMatch],
        })),

      deleteMatch: (matchId) =>
        set((state) => ({
          matches: state.matches.filter((m) => m.id !== matchId),
        })),

      updateActualScore: (matchId, field, value) =>
        set((state) => ({
          matches: state.matches.map((m) =>
            m.id === matchId ? { ...m, [field]: value } : m,
          ),
        })),

      resetScores: () =>
        set((state) => ({
          matches: state.matches.map((m) => ({
            ...m,
            actualHome: null,
            actualAway: null,
          })),
        })),
    }),
    {
      name: "citymundial-matches-storage",
    },
  ),
);
