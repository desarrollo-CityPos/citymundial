import { apiClient } from "@/config/apiClient";

export interface LeaderboardUser {
  userId: string;
  name: string;
  email: string;
  photoUrl: string;
  totalPoints: number;
  aciertos: number;
  casiAciertos: number;
  fallos: number;
  partidosJugados: number;
}

export const leaderboardService = {
  getLeaderboard: async (): Promise<LeaderboardUser[]> => {
    // Ajusta la ruta segun tu backend
    const { data } = await apiClient.get("/quinela/leaderboard");
    return data;
  },
};
