import React from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useMatchStore } from "@/store/useMatchStore";
import { getUserStats, getUserTotalPoints } from "@/utils/scoreCalculator";
import { Download, Trophy, Medal, Award } from "lucide-react";
import { toast } from "react-hot-toast";

export const LeaderboardScreen = () => {
  // 1. Traemos los datos de Zustand
  const { users, currentUser } = useAuthStore();
  const { matches } = useMatchStore();

  // 2. Procesamos y ordenamos a los usuarios
  // Mapeamos para calcular los puntos en vivo y luego ordenamos de mayor a menor (b - a)
  const rankedUsers = users
    .map((u) => ({
      ...u,
      totalPts: getUserTotalPoints(u, matches),
      stats: getUserStats(u, matches),
    }))
    .sort((a, b) => b.totalPts - a.totalPts);

  // 3. Función para exportar la tabla a CSV (Ideal para RRHH)
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent +=
      "Posición,Nombre,Email,Pronósticos Realizados,Aciertos Exactos,Aciertos Ganador,Puntos Totales\n";

    rankedUsers.forEach((u, index) => {
      csvContent += `${index + 1},"${u.name}","${u.email}",${u.stats.predictedCount},${u.stats.exacts},${u.stats.outcomes},${u.totalPts}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "citymundial_2026_Clasificacion_General.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Clasificación general descargada en CSV 📊");
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-850 p-6 rounded-3xl border border-gray-700 shadow-xl">
        {/* --- ENCABEZADO Y BOTÓN DE EXPORTACIÓN --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <Trophy className="w-8 h-8 text-amber-400" />
              Tabla General de la Empresa
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Clasificación general en vivo de todos los colaboradores
              registrados en el sistema.
            </p>
          </div>

          <button
            onClick={handleExportCSV}
            className="bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-xs py-2.5 px-4 rounded-xl border border-gray-600 transition duration-200 flex items-center gap-2 shadow-md"
          >
            <Download className="w-4 h-4" />
            Descargar Excel (CSV)
          </button>
        </div>

        {/* --- TABLA DE CLASIFICACIÓN --- */}
        <div className="overflow-x-auto rounded-xl border border-gray-750 shadow-inner">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-gray-900/80 text-gray-400 text-[11px] uppercase tracking-wider font-bold border-b border-gray-700">
                <th className="p-4 w-20 text-center">Pos</th>
                <th className="p-4">Colaborador</th>
                <th className="p-4 text-center">Pronósticos</th>
                <th className="p-4 text-center">Acertado Exacto (+3)</th>
                <th className="p-4 text-center">Acertado Ganador (+1)</th>
                <th className="p-4 text-right">Puntos Totales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700/50 bg-gray-800/20">
              {rankedUsers.map((user, idx) => {
                const isSelf = currentUser?.id === user.id;

                return (
                  <tr
                    key={user.id}
                    className={`transition-colors duration-150 ${
                      isSelf
                        ? "bg-emerald-900/40 text-white"
                        : "hover:bg-gray-700/30 text-gray-300"
                    }`}
                  >
                    {/* Columna: Posición con Insignias (Top 3) */}
                    <td className="p-4 text-center font-bold">
                      {idx === 0 ? (
                        <div className="inline-flex items-center gap-1 bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full text-xs font-black border border-amber-400/45 shadow-sm">
                          1° <Trophy className="w-3 h-3" />
                        </div>
                      ) : idx === 1 ? (
                        <div className="inline-flex items-center gap-1 bg-slate-400/20 text-slate-300 px-3 py-1 rounded-full text-xs font-black border border-slate-400/45 shadow-sm">
                          2° <Medal className="w-3 h-3" />
                        </div>
                      ) : idx === 2 ? (
                        <div className="inline-flex items-center gap-1 bg-amber-700/20 text-amber-500 px-3 py-1 rounded-full text-xs font-black border border-amber-700/45 shadow-sm">
                          3° <Award className="w-3 h-3" />
                        </div>
                      ) : (
                        <span className="text-gray-500">{idx + 1}°</span>
                      )}
                    </td>

                    {/* Columna: Info del Colaborador */}
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div>
                          <span className="font-bold block text-sm flex items-center gap-2">
                            {user.name}
                            {isSelf && (
                              <span className="bg-emerald-500 text-emerald-950 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
                                Tú
                              </span>
                            )}
                          </span>
                          <span className="text-xs text-gray-500 block mt-0.5">
                            {user.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Columna: Partidos Pronosticados */}
                    <td className="p-4 text-center font-medium text-xs">
                      <span className="bg-gray-900/50 px-2 py-1 rounded-md border border-gray-700">
                        {user.stats.predictedCount} / {user.stats.totalMatches}
                      </span>
                    </td>

                    {/* Columna: Marcadores Exactos */}
                    <td className="p-4 text-center font-medium text-cyan-400">
                      {user.stats.exacts}
                    </td>

                    {/* Columna: Ganadores Acertados */}
                    <td className="p-4 text-center font-medium text-teal-400">
                      {user.stats.outcomes}
                    </td>

                    {/* Columna: Puntos Totales */}
                    <td className="p-4 text-right font-black text-amber-400 text-xl">
                      {user.totalPts}{" "}
                      <span className="text-xs font-normal text-gray-500 ml-1">
                        pts
                      </span>
                    </td>
                  </tr>
                );
              })}

              {/* Si por alguna razón la lista estuviera vacía (aunque el admin siempre existirá) */}
              {rankedUsers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-12 text-gray-500 text-sm"
                  >
                    Aún no hay colaboradores registrados en la plataforma.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
