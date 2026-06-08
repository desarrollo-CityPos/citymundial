import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  mongoId: string;
  sqlId: string;
  name: string;
  email: string;
  balance: number;
  type: string;
  accessToken: string;
  isAdmin: boolean;
  predictions: Record<string, { home: number | ""; away: number | "" }>;
}

interface AuthState {
  currentUser: User | null;
  login: (user: User) => void;
  logout: () => void;
  // 1. Agregamos la firma de la función al contrato del store
  updateUserPredictions: (
    matchId: string,
    field: "home" | "away",
    value: number | "",
  ) => void;
  setPredictions: (
    predictions: Record<string, { home: number | ""; away: number | "" }>,
  ) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: null,

      login: (user) => set({ currentUser: user }),

      logout: () => set({ currentUser: null }),

      // 2. Implementamos la función para actualizar la UI instantáneamente
      updateUserPredictions: (matchId, field, value) =>
        set((state) => {
          // Si no hay usuario logueado, no hacemos nada
          if (!state.currentUser) return state;

          // Hacemos una copia profunda (Deep Copy) del estado actual de las predicciones
          // para no mutar el objeto original accidentalmente
          const currentPredictions = {
            ...(state.currentUser.predictions || {}),
          };
          console.log("Predicciones", currentPredictions);

          // Extraemos la predicción específica de este partido, o creamos una vacía
          const matchPrediction = currentPredictions[matchId] || {
            home: "",
            away: "",
          };

          // Retornamos el nuevo estado asegurándonos de actualizar SOLO el matchId correcto
          return {
            currentUser: {
              ...state.currentUser,
              predictions: {
                ...currentPredictions,
                [matchId]: {
                  ...matchPrediction,
                  [field]: value,
                },
              },
            },
          };
        }),

      // 3. Implementación de la nueva función
      setPredictions: (predictions) =>
        set((state) => {
          if (!state.currentUser) return state;
          return {
            currentUser: {
              ...state.currentUser,
              predictions: predictions,
            },
          };
        }),
    }),
    {
      name: "citymundial-auth-storage",
    },
  ),
);
