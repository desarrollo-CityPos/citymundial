import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { matchService } from "../services/matchService";

export const MATCHES_KEYS = {
  all: ["matches"] as const,
};

// 1. Hook para OBTENER los partidos
export const useMatches = () => {
  return useQuery({
    queryKey: MATCHES_KEYS.all,
    queryFn: matchService.getMatches,
    staleTime: 1000 * 60 * 5,
  });
};

// 2. Hook para CREAR un partido
export const useCreateMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: matchService.createMatch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCHES_KEYS.all });
      toast.success("Partido creado exitosamente.");
    },
  });
};

// 3. Hook para ACTUALIZAR el marcador real
export const useUpdateMatchScore = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      home,
      away,
    }: {
      id: string;
      home: number | null;
      away: number | null;
    }) => matchService.updateMatchScore(id, home, away),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCHES_KEYS.all });
    },
  });
};

// 4. Hook para cerrar el partido
export const useCloseMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      home,
      away,
    }: {
      id: string;
      home: number;
      away: number;
    }) => matchService.closeMatch(id, home, away),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCHES_KEYS.all });
      toast.success("Partido cerrado. Se han calculado los puntos.");
    },
  });
};

// 5. Hook para ELIMINAR un partido
export const useDeleteMatch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: matchService.deleteMatch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCHES_KEYS.all });
      toast.success("Partido eliminado del sistema.");
    },
  });
};
