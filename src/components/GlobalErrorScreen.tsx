import {
  useRouteError,
  isRouteErrorResponse,
  useNavigate,
} from "react-router-dom";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

export const GlobalErrorScreen = () => {
  // Capturamos el error que provocó el fallo
  const error = useRouteError();
  const navigate = useNavigate();

  // Función para recargar la aplicación limpiamente
  const handleRefresh = () => {
    window.location.href = "/";
  };

  // Extraemos el mensaje de error para ayudar en el debug
  let errorMessage = "Ocurrió un error inesperado en la aplicación.";

  if (isRouteErrorResponse(error)) {
    // Errores de navegación (ej. 404)
    errorMessage =
      error.status === 404 ? "La ruta que buscas no existe." : error.statusText;
  } else if (error instanceof Error) {
    // Errores de código (ej. el famoso 310)
    errorMessage = error.message;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Luces de fondo estilo estadio (Rojas por el error) */}
      <div className="absolute top-[-10%] left-[-10%] bg-red-500/10 w-96 h-96 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] bg-orange-500/10 w-96 h-96 rounded-full blur-[120px]"></div>

      <div className="max-w-lg w-full bg-gray-850/80 backdrop-blur-md rounded-3xl border border-red-900/50 p-8 shadow-2xl relative text-center">
        {/* Ícono de Advertencia / VAR */}
        <div className="inline-flex bg-red-500/10 p-5 rounded-full shadow-inner border border-red-500/20 mb-6">
          <AlertTriangle className="w-12 h-12 text-red-500" />
        </div>

        <h1 className="text-3xl font-black text-white mb-2 tracking-tight">
          ¡Falta técnica!
        </h1>
        <p className="text-gray-400 text-sm mb-6">
          El árbitro (sistema) ha detenido el partido porque algo salió mal en
          la cancha. No te preocupes, tus pronósticos guardados están a salvo.
        </p>

        {/* Caja técnica para el desarrollador (se puede ocultar en prod si lo deseas) */}
        <div className="bg-gray-900/80 rounded-xl p-4 mb-8 border border-gray-800 text-left overflow-x-auto">
          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mb-1">
            Detalle del error técnico:
          </span>
          <code className="text-xs text-red-400 font-mono">{errorMessage}</code>
        </div>

        {/* Botones de acción */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handleRefresh}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-3 px-6 rounded-xl shadow-lg transition duration-200 flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Reiniciar Aplicación
          </button>

          <button
            onClick={() => navigate("/dashboard")}
            className="bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 font-bold text-sm py-3 px-6 rounded-xl transition duration-200 flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            Ir al Inicio
          </button>
        </div>
      </div>
    </div>
  );
};
