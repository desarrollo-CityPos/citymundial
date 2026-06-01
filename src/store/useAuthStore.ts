import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MOCK_USERS } from "../utils/mockData";

// Definimos las interfaces para aprovechar TypeScript
export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  isAdmin: boolean;
  predictions: Record<number, { home: number | ""; away: number | "" }>;
}

interface AuthState {
  users: User[];
  currentUser: User | null;
  login: (user: User) => void;
  register: (newUser: User) => void;
  logout: () => void;
  updateUserPredictions: (
    userId: string,
    matchId: number,
    field: "home" | "away",
    value: number | "",
  ) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // Estado inicial
      users: MOCK_USERS,
      currentUser: null,

      // Acciones
      login: (user) => set({ currentUser: user }),

      register: (newUser) =>
        set((state) => ({
          users: [...state.users, newUser],
          currentUser: newUser,
        })),

      logout: () => set({ currentUser: null }),

      // Lógica para actualizar las predicciones del usuario activo
      updateUserPredictions: (userId, matchId, field, value) =>
        set((state) => {
          const updatedUsers = state.users.map((u) => {
            if (u.id === userId) {
              const updatedPred = { ...u.predictions };
              if (!updatedPred[matchId]) {
                updatedPred[matchId] = { home: "", away: "" };
              }
              updatedPred[matchId][field] = value;
              return { ...u, predictions: updatedPred };
            }
            return u;
          });

          const currentUpdated =
            updatedUsers.find((u) => u.id === userId) || null;

          return {
            users: updatedUsers,
            currentUser: currentUpdated, // Actualizamos también el usuario actual para que la UI reaccione
          };
        }),
    }),
    {
      name: "citymundial-auth-storage", // Nombre de la llave en localStorage
    },
  ),
);
