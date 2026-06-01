import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "@/store/useAuthStore";
import { useMatchStore, Match } from "@/store/useMatchStore";
import { toast } from "react-hot-toast";
import {
  ShieldAlert,
  Lock,
  Trash2,
  RefreshCw,
  PlusCircle,
  CheckCircle2,
} from "lucide-react";

// --- CONSTANTES PARA AUTACOMPLETADO ---
const TEAM_PRESETS = [
  { name: "México", flag: "🇲🇽" },
  { name: "Estados Unidos", flag: "🇺🇸" },
  { name: "Canadá", flag: "🇨🇦" },
  { name: "Argentina", flag: "🇦🇷" },
  { name: "Brasil", flag: "🇧🇷" },
  { name: "Francia", flag: "🇫🇷" },
  { name: "España", flag: "🇪🇸" },
  { name: "Alemania", flag: "🇩🇪" },
  { name: "Inglaterra", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  { name: "Italia", flag: "🇮🇹" },
  { name: "Países Bajos", flag: "🇳🇱" },
  { name: "Portugal", flag: "🇵🇹" },
];

const STAGE_PRESETS = [
  "Grupo A",
  "Grupo B",
  "Grupo C",
  "Grupo D",
  "Grupo E",
  "Grupo F",
  "Octavos de Final",
  "Cuartos de Final",
  "Semifinal",
  "Tercer Lugar",
  "Gran Final",
];

// --- ESQUEMA DE VALIDACIÓN PARA NUEVOS PARTIDOS ---
const newMatchSchema = z.object({
  group: z.string().min(1, "La fase es requerida"),
  date: z.string().min(1, "La fecha es requerida"),
  time: z.string(),
  stadium: z.string(),
  home: z.string().min(1, "Requerido"),
  homeFlag: z.string(),
  away: z.string().min(1, "Requerido"),
  awayFlag: z.string(),
});

type NewMatchFormValues = z.infer<typeof newMatchSchema>;

export const AdminScreen = () => {
  const { currentUser } = useAuthStore();
  const { matches, addMatch, deleteMatch, updateActualScore, resetScores } =
    useMatchStore();

  // Configuración del formulario
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<NewMatchFormValues>({
    resolver: zodResolver(newMatchSchema),
    defaultValues: {
      group: "Octavos de Final",
      homeFlag: "🏳️",
      awayFlag: "🏳️",
    },
  });

  // --- PROTECCIÓN DE RUTA A NIVEL DE COMPONENTE ---
  if (!currentUser?.isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="bg-red-950/20 border-2 border-red-500/30 rounded-3xl p-8 text-center max-w-lg shadow-xl backdrop-blur-sm">
          <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black text-red-400 uppercase tracking-wide">
            Acceso Restringido
          </h2>
          <p className="text-sm text-gray-300 mt-2">
            Esta consola de administración es exclusiva para los gestores
            autorizados del torneo.
          </p>
        </div>
      </div>
    );
  }

  // --- MANEJADORES DE ACCIONES ---
  const onAddMatch = (data: NewMatchFormValues) => {
    // Generamos un ID autoincremental seguro basado en los existentes
    const nextId =
      matches.length > 0 ? Math.max(...matches.map((m) => m.id)) + 1 : 1;

    const newMatchObj: Match = {
      id: nextId,
      ...data,
      actualHome: null,
      actualAway: null,
    };

    addMatch(newMatchObj);
    reset(); // Limpia el formulario
    toast.success(`¡Partido agregado! ${data.home} vs ${data.away}`);
  };

  const handleDelete = (matchId: number) => {
    if (
      window.confirm(
        "¿Seguro que deseas eliminar este partido? Se perderán los puntos asociados.",
      )
    ) {
      deleteMatch(matchId);
      toast.error("Partido eliminado del fixture.");
    }
  };

  const handleReset = () => {
    if (
      window.confirm(
        "🚨 ¿Estás seguro? Esto borrará TODOS los resultados reales y los puntos volverán a cero.",
      )
    ) {
      resetScores();
      toast.success("Resultados reales reiniciados a cero.");
    }
  };

  return (
    <div className="space-y-6">
      {/* --- ENCABEZADO DE ADMIN --- */}
      <div className="bg-amber-950/30 border-2 border-amber-500/30 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-amber-500/10 w-64 h-64 rounded-full blur-3xl -z-10"></div>
        <h2 className="text-2xl font-bold text-amber-300 flex items-center gap-2">
          <ShieldAlert className="w-7 h-7" /> Consola de Administrador
          Autorizado
        </h2>
        <p className="text-sm text-gray-300 mt-2 max-w-3xl">
          Gestiona el fixture oficial. Agrega nuevos partidos de fases finales o
          fase de grupos, elimina encuentros o ingresa los resultados en tiempo
          real para actualizar la tabla de posiciones general de la empresa.
        </p>

        <div className="mt-5">
          <button
            onClick={handleReset}
            className="bg-red-900/40 hover:bg-red-900/60 border border-red-500/50 text-red-200 font-bold text-xs py-2 px-4 rounded-xl transition flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Reiniciar Todos los Marcadores
            Reales
          </button>
        </div>
      </div>

      {/* --- FORMULARIO: AGREGAR NUEVO PARTIDO --- */}
      <div className="bg-gray-850 p-6 rounded-3xl border border-gray-700 shadow-lg space-y-6">
        <div className="border-b border-gray-750 pb-4">
          <h3 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
            <PlusCircle className="w-5 h-5" /> Agregar Nuevo Partido
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Crea encuentros para las siguientes fases a medida que avance el
            torneo.
          </p>
        </div>

        <form onSubmit={handleSubmit(onAddMatch)} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">
                Fase o Grupo
              </label>
              <select
                {...register("group")}
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-2.5 text-sm text-white focus:ring-2 focus:ring-emerald-500"
              >
                {STAGE_PRESETS.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">
                Fecha del Partido
              </label>
              <input
                type="text"
                {...register("date")}
                placeholder="Ej. 28 de Junio, 2026"
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-2.5 text-sm text-white focus:ring-2 focus:ring-emerald-500"
              />
              {errors.date && (
                <span className="text-red-400 text-[10px]">
                  {errors.date.message}
                </span>
              )}
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">
                Hora y Sede (Estadio)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  {...register("time")}
                  placeholder="16:00"
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl p-2.5 text-sm text-white focus:ring-2 focus:ring-emerald-500"
                />
                <input
                  type="text"
                  {...register("stadium")}
                  placeholder="Estadio"
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl p-2.5 text-sm text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Equipos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-900/60 p-4 rounded-2xl border border-gray-800">
            {/* Equipo Local */}
            <div className="space-y-2">
              <span className="text-xs text-emerald-400 font-bold tracking-wide uppercase">
                Equipo Local
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  {...register("home")}
                  placeholder="País Local"
                  className="flex-grow bg-gray-900 border border-gray-700 rounded-xl p-2 text-sm text-white focus:ring-2 focus:ring-emerald-500"
                />
                <input
                  type="text"
                  {...register("homeFlag")}
                  placeholder="Bandera"
                  className="w-16 bg-gray-900 border border-gray-700 rounded-xl p-2 text-center text-sm text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              {/* Presets Locales */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="text-[10px] text-gray-500 self-center mr-1">
                  Rápido:
                </span>
                {TEAM_PRESETS.map((team) => (
                  <button
                    key={`home-${team.name}`}
                    type="button"
                    // Así es como react-hook-form actualiza inputs programáticamente
                    onClick={() => {
                      setValue("home", team.name);
                      setValue("homeFlag", team.flag);
                    }}
                    className="text-[11px] bg-gray-800 hover:bg-gray-700 text-gray-300 px-2 py-0.5 rounded-md border border-gray-700 transition"
                  >
                    {team.flag} {team.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Equipo Visitante */}
            <div className="space-y-2">
              <span className="text-xs text-cyan-400 font-bold tracking-wide uppercase">
                Equipo Visitante
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  {...register("away")}
                  placeholder="País Visitante"
                  className="flex-grow bg-gray-900 border border-gray-700 rounded-xl p-2 text-sm text-white focus:ring-2 focus:ring-emerald-500"
                />
                <input
                  type="text"
                  {...register("awayFlag")}
                  placeholder="Bandera"
                  className="w-16 bg-gray-900 border border-gray-700 rounded-xl p-2 text-center text-sm text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              {/* Presets Visitantes */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="text-[10px] text-gray-500 self-center mr-1">
                  Rápido:
                </span>
                {TEAM_PRESETS.map((team) => (
                  <button
                    key={`away-${team.name}`}
                    type="button"
                    onClick={() => {
                      setValue("away", team.name);
                      setValue("awayFlag", team.flag);
                    }}
                    className="text-[11px] bg-gray-800 hover:bg-gray-700 text-gray-300 px-2 py-0.5 rounded-md border border-gray-700 transition"
                  >
                    {team.flag} {team.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-6 rounded-xl shadow-md transition flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" /> Guardar y Crear Partido
            </button>
          </div>
        </form>
      </div>

      {/* --- LISTADO: INGRESAR RESULTADOS REALES --- */}
      <div className="bg-gray-850 p-6 rounded-3xl border border-gray-700 shadow-lg">
        <h3 className="text-lg font-bold text-white mb-4">
          Ingresar Resultados Reales (Fixture)
        </h3>

        <div className="space-y-3">
          {matches.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">
              No hay partidos registrados en el sistema.
            </p>
          ) : (
            matches.map((match) => (
              <div
                key={match.id}
                className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 transition hover:border-gray-600"
              >
                {/* Info Partido */}
                <div className="flex flex-col md:items-start text-center md:text-left min-w-[200px]">
                  <span className="text-xs text-emerald-400 font-bold">
                    {match.group}
                  </span>
                  <span className="text-xs text-gray-500">
                    {match.date} {match.time && `• ${match.time}`}
                  </span>
                </div>

                {/* Ingreso de Marcadores Reales */}
                <div className="flex items-center gap-4 bg-gray-900 px-6 py-2.5 rounded-2xl border border-gray-750">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{match.homeFlag}</span>
                    <span className="text-sm font-bold text-white hidden sm:inline-block w-20 text-right truncate">
                      {match.home}
                    </span>
                    <input
                      type="number"
                      min="0"
                      placeholder="-"
                      value={match.actualHome === null ? "" : match.actualHome}
                      onChange={(e) =>
                        updateActualScore(
                          match.id,
                          "actualHome",
                          e.target.value === ""
                            ? null
                            : parseInt(e.target.value),
                        )
                      }
                      className="w-12 bg-gray-800 border border-gray-750 text-center rounded-lg py-1 text-sm font-black text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>

                  <span className="text-xs text-gray-600 font-black">VS</span>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      placeholder="-"
                      value={match.actualAway === null ? "" : match.actualAway}
                      onChange={(e) =>
                        updateActualScore(
                          match.id,
                          "actualAway",
                          e.target.value === ""
                            ? null
                            : parseInt(e.target.value),
                        )
                      }
                      className="w-12 bg-gray-800 border border-gray-750 text-center rounded-lg py-1 text-sm font-black text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <span className="text-sm font-bold text-white hidden sm:inline-block w-20 truncate">
                      {match.away}
                    </span>
                    <span className="text-xl">{match.awayFlag}</span>
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                  <div className="text-xs w-24 text-center">
                    {match.actualHome !== null && match.actualAway !== null ? (
                      <span className="bg-amber-400/10 text-amber-300 font-bold px-2.5 py-1 rounded-full border border-amber-400/20 flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Finalizado
                      </span>
                    ) : (
                      <span className="text-gray-500 italic">No jugado</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(match.id)}
                    title="Eliminar partido de la quiniela"
                    className="bg-red-950/40 hover:bg-red-900/60 text-red-400 p-2 rounded-lg border border-red-500/30 transition group"
                  >
                    <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
