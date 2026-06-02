import { apiClient } from "@/config/apiClient";

interface BackendAuthResponse {
  access_token: string;
  origin: string;
  user: {
    sqlId: string;
    mongoId: string;
    name: string;
    email: string;
    balance: number;
    type: string;
  };
}

export const loginToBackend = async (
  firebaseToken: string,
  fcmToken: string,
): Promise<BackendAuthResponse> => {
  // Ajusta la URL a la ruta real de tu backend para login
  const url = `/auth/login`; // Reemplaza /auth/login por el endpoint correcto de tu API

  const response = await apiClient.post(url, {
    firebaseToken,
    fcmToken,
  });

  return response.data;
};
