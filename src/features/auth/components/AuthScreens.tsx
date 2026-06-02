import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "@/config/firebase";
import { useAuthStore } from "@/store/useAuthStore";
import { CityMundialLogo } from "@/components/CityMundialLogo";
import { toast } from "react-hot-toast";
import { loginToBackend } from "../services/authService";
import { checkIsAdmin } from "@/utils/helpers/authHelpers";

export const AuthScreen = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);

      // 1. Autenticamos con Google y Firebase
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // 2. Obtenemos el JWT seguro de Firebase
      const firebaseToken = await user.getIdToken();

      // 3. Obtenemos el FCM Token (Si lo estás usando para web).
      // NOTA: Para obtener el FCM real en web necesitas configurar la librería de Firebase Messaging.
      // Por ahora, enviaremos un string vacío o un placeholder si tu backend lo exige,
      // pero te recomiendo implementar Firebase Messaging si necesitas push reales.
      const fcmToken = "dummy-fcm-token-for-web"; // TODO: Implementar getToken() de firebase/messaging

      // 4. Llamamos a tu backend con los tokens
      const backendData = await loginToBackend(firebaseToken, fcmToken);

      // 2. EVALUAMOS SI ES ADMIN USANDO EL HELPER Y EL EMAIL DEL BACKEND
      // (O puedes usar directamente `user.email` de Google, ya que ambos coinciden)
      const isAdminUser = checkIsAdmin(backendData.user.email);

      // 5. Formateamos y guardamos en Zustand
      const userData = {
        mongoId: backendData.user.mongoId,
        sqlId: backendData.user.sqlId,
        name: backendData.user.name,
        email: backendData.user.email,
        balance: backendData.user.balance,
        type: backendData.user.type,
        accessToken: backendData.access_token, // Tu token del backend
        isAdmin: isAdminUser, // Ajusta tu lógica de Admin aquí
        predictions: {}, // Inicializamos predicciones vacías por ahora
      };

      login(userData);

      toast.success(`¡Bienvenido, ${userData.name}!`);
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Error en autenticación:", error);
      if (error.code === "auth/popup-closed-by-user") {
        toast.error("Inicio de sesión cancelado.");
      } else {
        toast.error("Ocurrió un error al validar tus credenciales.");
      }
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Luces de fondo estilo estadio */}
      <div className="absolute top-[-10%] left-[-10%] bg-emerald-500/10 w-96 h-96 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] bg-teal-500/10 w-96 h-96 rounded-full blur-[120px]"></div>

      <div className="max-w-md w-full bg-gray-850/80 backdrop-blur-md rounded-3xl border border-gray-700 p-8 shadow-2xl relative text-center">
        {/* Logo */}
        <div className="mb-8">
          <div className="inline-flex bg-gray-900/80 p-5 rounded-3xl shadow-2xl border border-gray-750/80 transform hover:scale-105 transition duration-300 mb-6 w-full justify-center">
            <CityMundialLogo className="w-full max-w-[280px] h-auto" />
          </div>
          <h1 className="text-2xl font-bold text-white">
            Acceso a la Quiniela
          </h1>
          <p className="text-sm text-gray-400 mt-2">
            Plataforma Oficial Corporativa
          </p>
        </div>

        {/* Botón de Google */}
        <button
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full bg-white hover:bg-gray-100 text-gray-900 font-bold py-3.5 px-4 rounded-xl shadow-lg transition duration-200 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <span className="animate-pulse">Conectando de forma segura...</span>
          ) : (
            <>
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Continuar con Google
            </>
          )}
        </button>

        {/* Políticas */}
        <div className="mt-6 border-t border-gray-700/60 pt-6">
          <p className="text-[11px] text-gray-500 leading-relaxed">
            Al continuar, verificaremos tu identidad utilizando el servicio
            seguro de Google. Asegúrate de usar el correo corporativo para
            participar en la tabla de clasificación.
          </p>
        </div>
      </div>
    </div>
  );
};
