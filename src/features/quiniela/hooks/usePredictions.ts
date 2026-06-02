import { useMutation } from "@tanstack/react-query";
import {
  predictionService,
  PredictionPayload,
} from "../services/predictionService";

export const useUpdatePredictions = () => {
  return useMutation({
    mutationFn: (predictions: PredictionPayload[]) =>
      predictionService.saveBulkPredictions(predictions),
    // Los errores (toast.error) ya son manejados automaticamente por tu interceptor de Axios
  });
};
