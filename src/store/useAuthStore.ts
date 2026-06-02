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
  predictions: Record<number, { home: number | ""; away: number | "" }>;
}

interface AuthState {
  currentUser: User | null;
  login: (user: User) => void;
  logout: () => void;
  // 1. Agregamos la firma de la función al contrato del store
  updateUserPredictions: (
    matchId: number,
    field: "home" | "away",
    value: number | "",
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

          // Extraemos las predicciones actuales (o un objeto vacío si no tiene)
          const currentPredictions = state.currentUser.predictions || {};
          const matchPrediction = currentPredictions[matchId] || {
            home: "",
            away: "",
          };

          // Retornamos el nuevo estado fusionando los datos nuevos con los viejos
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
    }),
    {
      name: "citymundial-auth-storage",
    },
  ),
);
