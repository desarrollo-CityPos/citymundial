import { apiClient } from "@/config/apiClient";

// Definimos la estructura exacta para un solo item
// Esto coincide con PredictionItemDto en el backend
export interface PredictionPayload {
  matchId: string;
  homeScore: number;
  awayScore: number;
}

export const predictionService = {
  saveBulkPredictions: async (
    predictions: PredictionPayload[],
  ): Promise<any> => {
    // 1. Adaptacion de la estructura del Payload
    // Envolvemos el arreglo dentro de un objeto con la llave "predictions"
    // Esto es estrictamente necesario para cumplir con la clase SaveMultiplePredictionsDto
    const formattedPayload = {
      predictions: predictions,
    };

    // 2. Ejecucion de la peticion HTTP
    // Ahora enviamos el objeto formateado en lugar del arreglo crudo
    const { data } = await apiClient.post(
      "/quinela/predictions",
      formattedPayload,
    );

    return data;
  },
};
