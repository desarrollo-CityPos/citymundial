import { apiClient } from "@/config/apiClient";
import { Match } from "@/utils/types"; // Asegúrate de que esta interfaz incluya matchId: number

const BASE_URL = "/quinela/matches";

// Tipo omitiendo lo que el backend genera o no necesita al crear
// Añadimos "matchId" a la lista de cosas que omitimos al momento de CREAR
type CreateMatchPayload = Omit<
  Match,
  "_id" | "id" | "matchId" | "actualHome" | "actualAway" | "kickoffAt"
>;

export const matchService = {
  // Obtener todos los partidos
  getMatches: async (): Promise<Match[]> => {
    const { data } = await apiClient.get(BASE_URL);
    return data;
  },

  // Creacion alineada con CreateMatchDto (incluye matchId numérico)
  createMatch: async (matchData: CreateMatchPayload): Promise<Match> => {
    const { data } = await apiClient.post(BASE_URL, matchData);
    return data;
  },

  // Mantenemos el PATCH original por si lo necesitas para correcciones en vivo
  updateMatchScore: async (
    id: string,
    actualHome: number | null,
    actualAway: number | null,
  ): Promise<Match> => {
    const { data } = await apiClient.patch(`${BASE_URL}/${id}`, {
      actualHome,
      actualAway,
    });
    return data;
  },

  // Endpoint para cerrar el partido de forma definitiva
  closeMatch: async (
    id: string,
    actualHome: number,
    actualAway: number,
  ): Promise<Match> => {
    const { data } = await apiClient.post(`${BASE_URL}/${id}/close`, {
      actualHome,
      actualAway,
    });
    return data;
  },

  deleteMatch: async (id: string): Promise<void> => {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
