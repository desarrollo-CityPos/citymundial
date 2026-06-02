import { useQuery } from "@tanstack/react-query";
import { leaderboardService } from "../services/leaderboardService";

export const useLeaderboard = () => {
  return useQuery({
    queryKey: ["leaderboard"],
    queryFn: leaderboardService.getLeaderboard,
    staleTime: 1000 * 60 * 5, // La informacion se considera fresca por 5 minutos
  });
};
