import React, { useState } from "react";
// import { Link } from "react-redux"; // En caso de usar rutas, pero usaremos el botón simple de tu PoC
import { useAuthStore } from "@/store/useAuthStore";
import { useMatchStore } from "@/store/useMatchStore";
import { calculateMatchPoints } from "@/utils/scoreCalculator";
import { Search, Save, ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "react-hot-toast";

export const PredictionsScreen = () => {
  // 1. Consumimos los Stores de Zustand
  const { currentUser, updateUserPredictions } = useAuthStore();
  const { matches } = useMatchStore();

  // 2. Estados locales para Filtros y Búsqueda
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState("Todos");

  if (!currentUser) return null;

  // 3. Obtener Grupos Disponibles dinámicamente para el selector
  const groups = ["Todos", ...new Set(matches.map((m) => m.group))];

  // 4. Lógica de Filtrado de Partidos
  const filteredMatches = matches.filter((match) => {
    const matchesGroup =
      selectedGroupFilter === "Todos" || match.group === selectedGroupFilter;
    const matchesSearch =
      match.home.toLowerCase().includes(searchTerm.toLowerCase()) ||
      match.away.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesGroup && matchesSearch;
  });

  // 5. Manejador de cambios en los inputs de pronósticos
  const handleInputChange = (
    matchId: number,
    field: "home" | "away",
    value: string,
  ) => {
    // Si el usuario borra el input, guardamos un string vacío, si no, lo convertimos a número
    const parsedValue = value === "" ? "" : parseInt(value, 10);

    // Validamos que no metan números negativos ridículos
    if (typeof parsedValue === "number" && parsedValue < 0) return;

    // Llamamos a la acción de Zustand que actualiza tanto al usuario en la lista como al currentUser
    updateUserPredictions(currentUser.id, matchId, field, parsedValue);
  };

  const handleGlobalSave = () => {
    toast.success("¡Todos tus pronósticos se han asegurado en el sistema! 💾");
  };

  return (
    <div className="space-y-6">
      {/* --- ENCABEZADO Y FILTROS --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-850 p-4 rounded-2xl border border-gray-700 shadow-md">
        <div>
          <h2 className="text-xl font-bold text-white">
            Completa tus Pronósticos
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Introduce tu marcador estimado para cada encuentro de la copa.
          </p>
        </div>

        {/* Contenedor de Filtros */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {/* Input de Búsqueda */}
          <div className="relative flex-grow md:flex-grow-0">
            <input
              type="text"
              placeholder="Buscar país..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg py-1.5 px-3 pl-8 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full md:w-48 transition-all"
            />
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2.5" />
          </div>

          {/* Selector de Grupos */}
          <select
            value={selectedGroupFilter}
            onChange={(e) => setSelectedGroupFilter(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg py-1.5 px-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            {groups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* --- LISTADO DE TARJETAS DE PARTIDOS (GRID) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMatches.map((match) => {
          // Buscamos la predicción guardada en el usuario actual, si no existe ponemos el estado vacío
          const pred = currentUser.predictions[match.id] || {
            home: "",
            away: "",
          };

          // Verificamos si el partido ya fue jugado por el administrador
          const isPlayed =
            match.actualHome !== null && match.actualAway !== null;
          const pointsEarned = isPlayed
            ? calculateMatchPoints(pred, match)
            : null;

          return (
            <div
              key={match.id}
              className="bg-gray-855 rounded-2xl border border-gray-750 shadow-md p-4 hover:border-emerald-600/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Info superior del partido */}
                <div className="flex justify-between items-center text-xs text-gray-400 mb-3 pb-2 border-b border-gray-800">
                  <span className="font-bold text-teal-400 tracking-wide">
                    {match.group}
                  </span>
                  <span className="text-gray-500">
                    {match.date} {match.time && `• ${match.time}`}
                  </span>
                </div>

                {/* Contenedor del Enfrentamiento (Local vs Visitante) */}
                <div className="flex justify-between items-center gap-3 my-4">
                  {/* Equipo Local */}
                  <div className="flex flex-col items-center flex-1">
                    <span
                      className="text-3xl mb-1 filter drop-shadow"
                      role="img"
                      aria-label={match.home}
                    >
                      {match.homeFlag}
                    </span>
                    <span className="text-sm font-bold text-center text-white line-clamp-1">
                      {match.home}
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      placeholder="-"
                      disabled={isPlayed} // Si el partido ya pasó, se bloquea el input para evitar fraudes
                      value={pred.home}
                      onChange={(e) =>
                        handleInputChange(match.id, "home", e.target.value)
                      }
                      className="w-14 bg-gray-800 border-2 border-gray-750 disabled:opacity-50 disabled:cursor-not-allowed hover:border-emerald-500 focus:border-emerald-500 text-center rounded-xl py-1.5 text-lg font-black text-white focus:outline-none mt-2 transition"
                    />
                  </div>

                  {/* Bloque Central: VS u Resultados Reales */}
                  <div className="flex flex-col items-center min-w-[70px]">
                    <span className="text-[10px] uppercase font-black tracking-widest text-gray-600">
                      VS
                    </span>
                    {isPlayed ? (
                      <div className="mt-2 bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[10px] font-extrabold px-2 py-0.5 rounded-md text-center whitespace-nowrap">
                        Real: {match.actualHome} - {match.actualAway}
                      </div>
                    ) : (
                      <div className="text-[10px] text-gray-500 italic mt-2 text-center">
                        Pendiente
                      </div>
                    )}
                  </div>

                  {/* Equipo Visitante */}
                  <div className="flex flex-col items-center flex-1">
                    <span
                      className="text-3xl mb-1 filter drop-shadow"
                      role="img"
                      aria-label={match.away}
                    >
                      {match.awayFlag}
                    </span>
                    <span className="text-sm font-bold text-center text-white line-clamp-1">
                      {match.away}
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      placeholder="-"
                      disabled={isPlayed} // Bloqueado si ya se jugó
                      value={pred.away}
                      onChange={(e) =>
                        handleInputChange(match.id, "away", e.target.value)
                      }
                      className="w-14 bg-gray-800 border-2 border-gray-750 disabled:opacity-50 disabled:cursor-not-allowed hover:border-emerald-500 focus:border-emerald-500 text-center rounded-xl py-1.5 text-lg font-black text-white focus:outline-none mt-2 transition"
                    />
                  </div>
                </div>
              </div>

              {/* Parte Inferior: Sede y Estado de Puntos */}
              <div className="flex justify-between items-center pt-2 mt-2 border-t border-gray-800/60 text-[11px] text-gray-500">
                <span className="truncate max-w-[130px]" title={match.stadium}>
                  {match.stadium}
                </span>

                {pointsEarned !== null ? (
                  <span
                    className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                      pointsEarned === 3
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : pointsEarned === 1
                          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20"
                    }`}
                  >
                    {pointsEarned === 3
                      ? "¡+3 pts Exacto!"
                      : pointsEarned === 1
                        ? "+1 pt Ganador"
                        : "0 pts"}
                  </span>
                ) : (
                  <span className="text-emerald-400/80 font-medium flex items-center gap-1 text-[10px]">
                    <CheckCircle2 className="w-3 h-3" /> Auto-guardado
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {/* Estado Vacío (No se encontraron partidos) */}
        {filteredMatches.length === 0 && (
          <div className="col-span-full bg-gray-850 text-center py-12 rounded-2xl border border-gray-750">
            <p className="text-gray-400 text-sm">
              No se encontraron partidos con el filtro actual.
            </p>
          </div>
        )}
      </div>

      {/* --- BOTÓN DE GUARDADO GLOBAL / ACCIÓN DE ÉXITO --- */}
      <div className="flex justify-center pt-4">
        <button
          onClick={handleGlobalSave}
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-3 px-8 rounded-xl shadow-lg transition duration-200 flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          Asegurar mis Marcadores
        </button>
      </div>
    </div>
  );
};
