import { apiClient } from "@/config/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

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

  // Función para obtener y sincronizar las predicciones del usuario actual
  syncUserPredictions: async (): Promise<void> => {
    try {
      // 1. Hacemos la petición al backend.
      // Asumo que tu ruta es algo como GET /quinela/predictions/me
      const { data } = await apiClient.get("/quinela/predictions");

      // 2. Creamos un objeto vacío para almacenar el diccionario
      const formattedPredictions: Record<
        string,
        { home: number; away: number }
      > = {};

      // 3. Transformamos el Arreglo que envía Mongo al formato Record de Zustand
      data.forEach((pred: any) => {
        // En caso de que Mongo haga un populate, matchId podría ser un objeto.
        // Nos aseguramos de extraer siempre el string hexadecimal.
        const matchIdStr =
          typeof pred.matchId === "object"
            ? pred.matchId._id.toString()
            : pred.matchId.toString();

        formattedPredictions[matchIdStr] = {
          home: pred.homeScore,
          away: pred.awayScore,
        };
      });

      // 4. Inyectamos los datos transformados directamente en el Store global
      useAuthStore.getState().setPredictions(formattedPredictions);
    } catch (error) {
      console.error(
        "Error sincronizando las predicciones con el store:",
        error,
      );
    }
  },
};
