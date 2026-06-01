import React from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import { useMatchStore } from "@/store/useMatchStore";
import { getUserStats, getUserTotalPoints } from "@/utils/scoreCalculator";
import { Download, ChevronRight, Trophy } from "lucide-react";
import { toast } from "react-hot-toast";

export const DashboardScreen = () => {
  // Consumimos nuestros Stores globales
  const { currentUser, users } = useAuthStore();
  const { matches } = useMatchStore();

  // Si por alguna extraña razón currentUser es null aquí, no renderizamos nada
  // (aunque el Layout ya nos protege de esto)
  if (!currentUser) return null;

  // Calculamos las estadísticas del usuario actual usando nuestra nueva utilidad
  const currentUserStats = getUserStats(currentUser, matches);
  const userTotalPoints = getUserTotalPoints(currentUser, matches);

  // Progreso de predicciones (evitamos dividir por 0 si no hay partidos)
  const progressPercentage =
    currentUserStats.totalMatches > 0
      ? Math.round(
          (currentUserStats.predictedCount / currentUserStats.totalMatches) *
            100,
        )
      : 0;

  // Capamos el visual al 100% máximo
  const displayPercentage = progressPercentage > 100 ? 100 : progressPercentage;

  // --- Exportar CSV ---
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Nombre,Email,Partidos Pronosticados,Puntos Totales\n";

    users.forEach((u) => {
      const stats = getUserStats(u, matches);
      const points = getUserTotalPoints(u, matches);
      csvContent += `"${u.name}","${u.email}",${stats.predictedCount},${points}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "citymundial_2026_Reporte.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Reporte descargado correctamente en CSV");
  };

  return (
    <div className="space-y-6">
      {/* --- RESUMEN DEL EMPLEADO --- */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl p-6 border border-gray-700 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-teal-500/10 w-64 h-64 rounded-full blur-3xl -z-10"></div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="bg-emerald-400/10 text-emerald-400 text-xs font-bold tracking-widest uppercase px-3 py-1.5 rounded-full border border-emerald-400/20">
              Hola, {currentUser.name} 👋{" "}
              {currentUser.isAdmin && "• Administrador"}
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
                {userTotalPoints}
              </span>
              <span className="text-[10px] text-gray-500 block mt-1">
                Puntos reales
              </span>
            </div>
            <div className="bg-gray-800/80 backdrop-blur border border-gray-700 rounded-2xl p-4 text-center min-w-[110px] shadow-md">
              <span className="text-xs text-gray-400 block uppercase">
                Pronósticos
              </span>
              <span className="text-3xl font-black text-emerald-400">
                {currentUserStats.predictedCount}
              </span>
              <span className="text-[10px] text-gray-500 block mt-1">
                De {currentUserStats.totalMatches} partidos
              </span>
            </div>
            <div className="bg-gray-800/80 backdrop-blur border border-gray-700 rounded-2xl p-4 text-center min-w-[110px] shadow-md">
              <span className="text-xs text-gray-400 block uppercase">
                Marcador Exacto
              </span>
              <span className="text-3xl font-black text-cyan-400">
                {currentUserStats.exacts}
              </span>
              <span className="text-[10px] text-gray-500 block mt-1">
                3 pts cada uno
              </span>
            </div>
          </div>
        </div>

        {/* Barra de progreso de pronósticos */}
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

      {/* --- ACCESOS RÁPIDOS Y RANKING --- */}
      <div className="w-full">
        {/* Tabla Resumida de Posiciones */}
        <div className="bg-gray-800 rounded-2xl p-5 border border-gray-700 shadow-lg w-full">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Líderes de la Empresa
            </h3>
            {/* Cambiamos el botón por un Link de React Router */}
            <Link
              to="/leaderboard"
              className="text-xs text-emerald-400 hover:text-emerald-300 hover:underline font-bold flex items-center gap-1"
            >
              Ver tabla completa <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-700 text-gray-400 text-xs">
                  <th className="py-2">Pos.</th>
                  <th className="py-2">Colaborador</th>
                  <th className="py-2 text-center">Pronósticos</th>
                  <th className="py-2 text-right">Puntos Totales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {users
                  .map((u) => ({
                    ...u,
                    totalPts: getUserTotalPoints(u, matches),
                    stats: getUserStats(u, matches),
                  }))
                  .sort((a, b) => b.totalPts - a.totalPts)
                  .slice(0, 5) // Muestra solo el top 5
                  .map((user, idx) => (
                    <tr
                      key={user.id}
                      className={`${user.id === currentUser.id ? "bg-emerald-950/40" : ""}`}
                    >
                      <td className="py-3 font-bold">
                        {idx === 0
                          ? "🏆 1°"
                          : idx === 1
                            ? "🥈 2°"
                            : idx === 2
                              ? "🥉 3°"
                              : `${idx + 1}°`}
                      </td>
                      <td className="py-3">
                        <span className="font-semibold block text-white">
                          {user.name}
                        </span>
                        <span className="text-xs text-gray-500 block">
                          {user.email}
                        </span>
                      </td>
                      <td className="py-3 text-center text-gray-300">
                        {user.stats.predictedCount} / {user.stats.totalMatches}
                      </td>
                      <td className="py-3 text-right font-extrabold text-amber-300">
                        {user.totalPts} pts
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* --- BANNER INFORMATIVO (RECURSOS HUMANOS) --- */}
      <div className="bg-gradient-to-r from-teal-900/60 to-gray-800 rounded-2xl p-6 border border-teal-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h4 className="font-bold text-white text-base">
            ¿Deseas compartir los resultados con Recursos Humanos?
          </h4>
          <p className="text-xs text-gray-400 mt-1">
            Puedes exportar toda la base de datos de los competidores, puntajes
            y predicciones en un formato de Excel (CSV).
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs py-2.5 px-5 rounded-xl shadow-lg transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Exportar Reporte (CSV)
          </button>
        </div>
      </div>
    </div>
  );
};
