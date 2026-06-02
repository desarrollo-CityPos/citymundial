import axios from "axios";
import { toast } from "react-hot-toast";
import { useAuthStore } from "@/store/useAuthStore";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// --- INTERCEPTOR DE REQUEST (Inyecta tu token de Mongo/SQL) ---
apiClient.interceptors.request.use(
  (config) => {
    // Leemos el estado actual desde Zustand
    const token = useAuthStore.getState().currentUser?.accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// --- INTERCEPTOR DE RESPONSE (Manejo de errores global) ---
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si no hay respuesta del servidor (ej. backend caído)
    if (!error.response) {
      toast.error("Error de conexión con el servidor.");
      return Promise.reject(error);
    }

    // Extraemos el mensaje de tu backend
    const backendMessage =
      error.response.data?.Message || error.response.data?.message;
    const fallbackMessage = "Ocurrió un error inesperado.";

    toast.error(backendMessage || fallbackMessage);

    // Si el token expiró o es inválido (401)
    if (error.response.status === 401) {
      toast.error("Tu sesión ha expirado.");
      useAuthStore.getState().logout();
      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);
