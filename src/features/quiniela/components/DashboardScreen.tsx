import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useLeaderboard } from "../hooks/useLeaderboard";
import { useMatches } from "../hooks/useMatches";
// Importamos el icono Calendar para el diseño de la vista vacía
import { Download, Trophy, RefreshCw, Loader2, Calendar } from "lucide-react";
import { toast } from "react-hot-toast";

export const DashboardScreen = () => {
  const { currentUser } = useAuthStore();

  // 1. OBTENCION DE DATOS DESDE EL BACKEND
  // matches: Lo usamos solo para contar el total de partidos del torneo
  const { data: matches = [], isLoading: isLoadingMatches } = useMatches();

  // leaderboard: Trae la tabla de posiciones calculada por el backend
  const {
    data: leaderboard = [],
    isLoading: isLoadingLeaderboard,
    isFetching,
    refetch,
  } = useLeaderboard();

  // 2. ESTADO PARA EL ENFRIAMIENTO DEL BOTON DE RECARGA
  const [refreshCooldown, setRefreshCooldown] = useState(0);

  // Efecto para reducir el temporizador cada segundo
  useEffect(() => {
    if (refreshCooldown <= 0) return;
    const timer = setInterval(
      () => setRefreshCooldown((prev) => prev - 1),
      1000,
    );
    return () => clearInterval(timer);
  }, [refreshCooldown]);

  // CONTROL DE SEGURIDAD: Si no hay usuario en el store, rompemos el renderizado
  if (!currentUser) return null;

  // PANTALLA DE CARGA GLOBAL INICIAL
  if (isLoadingLeaderboard || isLoadingMatches) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-emerald-500">
        <Loader2 className="w-10 h-10 animate-spin mb-4" />
        <p className="text-gray-400">Cargando estadisticas globales...</p>
      </div>
    );
  }

  // 3. BUSCAMOS LAS ESTADISTICAS DEL USUARIO ACTUAL EN LA TABLA
  // Si la tabla viene vacía por falta de eventos, asignamos valores por defecto a la interfaz
  const myStats = leaderboard.find((u) => u.userId === currentUser.mongoId) || {
    totalPoints: 0,
    aciertos: 0,
    casiAciertos: 0,
    fallos: 0,
    partidosJugados: 0,
  };

  // 4. CALCULOS PARA LA BARRA DE PROGRESO DEL INDIVIDUAL
  const totalMatchesInTournament = matches.length > 0 ? matches.length : 1;
  const progressPercentage = Math.round(
    (myStats.partidosJugados / totalMatchesInTournament) * 100,
  );
  const displayPercentage = progressPercentage > 100 ? 100 : progressPercentage;

  // 5. MANEJADORES DE ACCIONES (REFRESCO MANUAL Y EXPORTAR)
  const handleManualRefresh = async () => {
    if (refreshCooldown > 0 || isFetching) return;
    await refetch();
    setRefreshCooldown(60);
    toast.success("Tabla de posiciones actualizada");
  };

  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent +=
      "Nombre,Email,Partidos Jugados,Aciertos Exactos,Puntos Totales\n";

    const sortedLeaderboard = [...leaderboard].sort(
      (a, b) => b.totalPoints - a.totalPoints,
    );

    sortedLeaderboard.forEach((u) => {
      csvContent += `"${u.name}","${u.email}",${u.partidosJugados},${u.aciertos},${u.totalPoints}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Reporte_Ranking_Quiniela.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Reporte descargado correctamente en CSV");
  };

  return (
    <div className="space-y-6">
      {/* SECCION ENCABEZADO Y CONTROL DE ACTUALIZACION */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Panel Principal</h1>
        <button
          onClick={handleManualRefresh}
          disabled={refreshCooldown > 0 || isFetching}
          className="flex items-center gap-2 bg-gray-800 hover:bg-gray-750 text-gray-300 px-3 py-1.5 rounded-lg border border-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-emerald-500" : ""}`}
          />
          {refreshCooldown > 0
            ? `Espera ${refreshCooldown}s`
            : "Actualizar Ranking"}
        </button>
      </div>

      {/* SECCION RESUMEN DEL EMPLEADO LOGUEADO */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl p-6 border border-gray-700 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-teal-500/10 w-64 h-64 rounded-full blur-3xl -z-10"></div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="bg-emerald-400/10 text-emerald-400 text-xs font-bold tracking-widest uppercase px-3 py-1.5 rounded-full border border-emerald-400/20">
              Hola, {currentUser.name}
              {currentUser.isAdmin && " - Administrador"}
            </span>
            <h2 className="text-3xl font-extrabold mt-3 text-white">
              Estado de tu Quiniela
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              Completa tus marcadores de la fase de grupos y compite contra tus
              colegas.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <div className="bg-gray-800/80 backdrop-blur border border-gray-700 rounded-2xl p-4 text-center min-w-[110px] shadow-md">
              <span className="text-xs text-gray-400 block uppercase">
                Puntaje
              </span>
              <span className="text-3xl font-black text-amber-400">
                {myStats.totalPoints}
              </span>
              <span className="text-[10px] text-gray-500 block mt-1">
                Puntos reales
              </span>
            </div>
            <div className="bg-gray-800/80 backdrop-blur border border-gray-700 rounded-2xl p-4 text-center min-w-[110px] shadow-md">
              <span className="text-xs text-gray-400 block uppercase">
                Pronosticos
              </span>
              <span className="text-3xl font-black text-emerald-400">
                {myStats.partidosJugados}
              </span>
              <span className="text-[10px] text-gray-500 block mt-1">
                De {totalMatchesInTournament} partidos
              </span>
            </div>
            <div className="bg-gray-800/80 backdrop-blur border border-gray-700 rounded-2xl p-4 text-center min-w-[110px] shadow-md">
              <span className="text-xs text-gray-400 block uppercase">
                Marcador Exacto
              </span>
              <span className="text-3xl font-black text-cyan-400">
                {myStats.aciertos}
              </span>
              <span className="text-[10px] text-gray-500 block mt-1">
                Acertados
              </span>
            </div>
          </div>
        </div>

        {/* COMPONENTE INTERNO: BARRA DE PROGRESO */}
        <div className="mt-6 pt-6 border-t border-gray-700/60">
          <div className="flex justify-between text-xs text-gray-400 mb-2">
            <span>Progreso de tus predicciones</span>
            <span className="font-bold text-teal-400">
              {displayPercentage}% Completado
            </span>
          </div>
          <div className="w-full bg-gray-750 rounded-full h-3 overflow-hidden border border-gray-700">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${displayPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* SECCION RANKING / LISTADO GLOBAL */}
      <div className="w-full">
        <div className="bg-gray-800 rounded-2xl p-5 border border-gray-700 shadow-lg w-full">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Lideres de la Empresa
            </h3>
          </div>

          {/* RENDICION CONDICIONAL PRINCIPAL DEL EMPTY STATE COVER */}
          {leaderboard.length === 0 ? (
            // Este bloque se dibuja unicamente si no existen predicciones calculadas en la base de datos
            <div className="flex flex-col items-center justify-center p-10 text-center bg-gray-900/40 rounded-xl border border-gray-750 my-2 space-y-4 relative overflow-hidden">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-amber-500/5 w-48 h-48 rounded-full blur-3xl -z-10"></div>

              <div className="bg-amber-500/10 p-4 rounded-full border border-amber-500/20 shadow-inner">
                <Calendar className="w-8 h-8 text-amber-400" />
              </div>

              <div className="max-w-md space-y-1.5">
                <h4 className="text-base font-bold text-white">
                  El evento todavia no ha iniciado
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Aun no hay puntuaciones calculadas en el sistema. Aprovecha
                  este tiempo previo al pitazo inicial para armar tu quinela y
                  asegurar tus pronosticos contra tus colegas.
                </p>
              </div>
            </div>
          ) : (
            // Si la base de datos contiene informacion, renderizamos la estructura de tabla normal
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-700 text-gray-400 text-xs">
                    <th className="py-2">Pos.</th>
                    <th className="py-2">Colaborador</th>
                    <th className="py-2 text-center">Pronosticos</th>
                    <th className="py-2 text-right">Puntos Totales</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {leaderboard.map((user, idx) => {
                    const isCurrentUser = user.userId === currentUser.mongoId;

                    return (
                      <tr
                        key={user.userId}
                        className={`
                          transition-colors
                          ${
                            isCurrentUser
                              ? "sticky bottom-0 z-20 bg-emerald-950 border-t-2 border-emerald-500 shadow-[0_-10px_20px_-5px_rgba(16,185,129,0.2)]"
                              : "bg-transparent hover:bg-gray-800/40"
                          }
                        `}
                      >
                        <td className="py-3 px-2 font-bold">
                          {idx === 0
                            ? "1."
                            : idx === 1
                              ? "2."
                              : idx === 2
                                ? "3."
                                : `${idx + 1}.`}
                        </td>

                        <td className="py-3 px-2">
                          <span
                            className={`font-semibold block ${isCurrentUser ? "text-emerald-400" : "text-white"}`}
                          >
                            {user.name} {isCurrentUser && "(Tu)"}
                          </span>
                          <span className="text-xs text-gray-500 block">
                            {user.email}
                          </span>
                        </td>

                        <td className="py-3 px-2 text-center text-gray-300">
                          {user.partidosJugados} / {totalMatchesInTournament}
                        </td>

                        <td className="py-3 px-2 text-right font-extrabold text-amber-300">
                          {user.totalPoints} pts
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* BANNER INFORMATIVO (RECURSOS HUMANOS) */}
      {/* Ocultamos el boton de exportar tambien si no hay informacion real para procesar */}
      {currentUser.isAdmin && leaderboard.length > 0 && (
        <div className="bg-gradient-to-r from-teal-900/60 to-gray-800 rounded-2xl p-6 border border-teal-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h4 className="font-bold text-white text-base">
              ¿Deseas compartir los resultados con Recursos Humanos?
            </h4>
            <p className="text-xs text-gray-400 mt-1">
              Puedes exportar toda la base de datos de los competidores y
              puntajes en un formato de Excel.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs py-2.5 px-5 rounded-xl shadow-lg transition flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> Exportar Reporte
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
