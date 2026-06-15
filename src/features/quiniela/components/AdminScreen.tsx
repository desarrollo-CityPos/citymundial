import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "@/store/useAuthStore";
import {
  useMatches,
  useCreateMatch,
  useCloseMatch,
  useDeleteMatch,
} from "../hooks/useMatches";
import {
  ChevronDown,
  Lock,
  Trash2,
  PlusCircle,
  CheckCircle2,
  Loader2,
  SaveAll,
} from "lucide-react";
import { toast } from "react-hot-toast";

// CONSTANTES PARA AUTOCOMPLETADO
const TEAM_PRESETS = [
  { name: "Alemania", code: "de" },
  { name: "Arabia Saudí", code: "sa" },
  { name: "Argelia", code: "dz" },
  { name: "Argentina", code: "ar" },
  { name: "Australia", code: "au" },
  { name: "Austria", code: "at" },
  { name: "Bélgica", code: "be" },
  { name: "Bosnia y Herzegovina", code: "ba" },
  { name: "Brasil", code: "br" },
  { name: "Cabo Verde", code: "cv" },
  { name: "Canadá", code: "ca" },
  { name: "Catar", code: "qa" },
  { name: "Colombia", code: "co" },
  { name: "Corea del Sur", code: "kr" },
  { name: "Costa de Marfil", code: "ci" },
  { name: "Croacia", code: "hr" },
  { name: "Curazao", code: "cw" },
  { name: "Ecuador", code: "ec" },
  { name: "Egipto", code: "eg" },
  { name: "Escocia", code: "gb-sct" }, // Código especial FlagCDN
  { name: "España", code: "es" },
  { name: "Estados Unidos", code: "us" },
  { name: "Francia", code: "fr" },
  { name: "Ghana", code: "gh" },
  { name: "Haití", code: "ht" },
  { name: "Inglaterra", code: "gb-eng" }, // Código especial FlagCDN
  { name: "Irak", code: "iq" },
  { name: "Irán", code: "ir" },
  { name: "Japón", code: "jp" },
  { name: "Jordania", code: "jo" },
  { name: "Marruecos", code: "ma" },
  { name: "México", code: "mx" },
  { name: "Noruega", code: "no" },
  { name: "Nueva Zelanda", code: "nz" },
  { name: "Países Bajos", code: "nl" },
  { name: "Panamá", code: "pa" },
  { name: "Paraguay", code: "py" },
  { name: "Portugal", code: "pt" },
  { name: "RD Congo", code: "cd" },
  { name: "República Checa", code: "cz" },
  { name: "Senegal", code: "sn" },
  { name: "Sudáfrica", code: "za" },
  { name: "Suecia", code: "se" },
  { name: "Suiza", code: "ch" },
  { name: "Turquía", code: "tr" },
  { name: "Túnez", code: "tn" },
  { name: "Uruguay", code: "uy" },
  { name: "Uzbekistán", code: "uz" },
];

const STAGE_PRESETS = [
  "Grupo A",
  "Grupo B",
  "Grupo C",
  "Grupo D",
  "Grupo E",
  "Grupo F",
  "Grupo G",
  "Grupo H",
  "Grupo I",
  "Grupo J",
  "Grupo K",
  "Grupo L",
  "Octavos de Final",
  "Cuartos de Final",
  "Semifinal",
  "Tercer Lugar",
  "Gran Final",
];

// ESQUEMA DE VALIDACIÓN (Alineado con CreateMatchDto)
const newMatchSchema = z.object({
  group: z.string().min(1, "La fase es requerida"),
  date: z.string().min(1, "La fecha es requerida"),
  time: z.string(),
  stadium: z.string(),
  home: z.string().min(1, "El equipo local es requerido"),
  homeFlag: z.string(),
  away: z.string().min(1, "El equipo visitante es requerido"),
  awayFlag: z.string(),
});

type NewMatchFormValues = z.infer<typeof newMatchSchema>;

export const AdminScreen = () => {
  const { currentUser } = useAuthStore();

  const { data: matches = [], isLoading: isLoadingMatches } = useMatches();
  const createMatchMutation = useCreateMatch();
  const closeMatchMutation = useCloseMatch();
  const deleteMatchMutation = useDeleteMatch();

  // Estado local para almacenar temporalmente los marcadores que el admin está tecleando
  const [localScores, setLocalScores] = useState<
    Record<string, { home: string | number; away: string | number }>
  >({});
  // Estado para controlar si el formulario está abierto o cerrado
  const [isFormOpen, setIsFormOpen] = useState(false);

  // ORDENAMIENTO DE PARTIDOS
  // Clonamos el arreglo original y lo ordenamos alfabéticamente por grupo,
  // y como criterio secundario, por fecha.
  const sortedMatches = [...matches].sort((a, b) => {
    const groupComparison = a.date.localeCompare(b.date);
    // Si las fechas son iguales, ordenamos por hora
    if (groupComparison === 0) {
      const timeA = a.time || "";
      const timeB = b.time || "";
      const timeComparison = timeA.localeCompare(timeB);
      // Si la hora es igual, desempate por grupo
      if (timeComparison === 0) return a.group.localeCompare(b.group);
      return timeComparison;
    }
    return groupComparison;
  });

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<NewMatchFormValues>({
    resolver: zodResolver(newMatchSchema),
    defaultValues: {
      group: "Grupo A",
      homeFlag: "🏳️",
      awayFlag: "🏳️",
    },
  });

  if (!currentUser?.isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="bg-red-950/20 border-2 border-red-500/30 rounded-3xl p-8 text-center max-w-lg shadow-xl backdrop-blur-sm">
          <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black text-red-400 uppercase tracking-wide">
            Acceso Restringido
          </h2>
          <p className="text-sm text-gray-300 mt-2">
            Esta consola de administración es exclusiva para los gestores.
          </p>
        </div>
      </div>
    );
  }

  const onAddMatch = (data: NewMatchFormValues) => {
    createMatchMutation.mutate(data, {
      onSuccess: () => {
        reset();
        setIsFormOpen(false); // Cierra el acordeón al guardar con éxito
      },
    });
  };

  // Actualiza unicamente el estado temporal de la vista
  const handleLocalScoreChange = (
    mongoId: string,
    field: "home" | "away",
    value: string,
  ) => {
    setLocalScores((prev) => ({
      ...prev,
      [mongoId]: {
        ...(prev[mongoId] || { home: "", away: "" }),
        [field]: value,
      },
    }));
  };

  // Envia el POST final de cierre al backend
  const handleCloseMatch = (mongoId: string) => {
    const scores = localScores[mongoId];

    if (!scores || scores.home === "" || scores.away === "") {
      toast.error("Debes ingresar ambos marcadores para cerrar el partido.");
      return;
    }

    const numericHome = Number(scores.home);
    const numericAway = Number(scores.away);

    if (numericHome < 0 || numericAway < 0) {
      toast.error("Los marcadores no pueden ser negativos.");
      return;
    }

    closeMatchMutation.mutate({
      id: mongoId,
      home: numericHome,
      away: numericAway,
    });
  };

  const handleDelete = (mongoId: string) => {
    if (
      window.confirm(
        "¿Seguro que deseas eliminar este partido? Se perderán las predicciones asociadas.",
      )
    ) {
      deleteMatchMutation.mutate(mongoId);
    }
  };

  return (
    <div className="space-y-6">
      {/* FORMULARIO: AGREGAR PARTIDO (Contenedor Desplegable) */}
      <div className="bg-gray-850 rounded-3xl border border-gray-700 shadow-lg overflow-hidden transition-all duration-300">
        {/* Cabecera Clickable (Botón) */}
        <button
          type="button"
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="w-full flex items-center justify-between p-6 bg-gray-850 hover:bg-gray-800 transition-colors focus:outline-none"
        >
          <h3 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
            <PlusCircle className="w-5 h-5" /> Registrar Encuentro Oficial
          </h3>
          <ChevronDown
            className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${
              isFormOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Cuerpo del Formulario (Renderizado Condicional) */}
        {isFormOpen && (
          <div className="p-6 pt-0 border-t border-gray-750/50 mt-2">
            <form
              onSubmit={handleSubmit(onAddMatch)}
              className="space-y-5 pt-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* ... Los selects e inputs de Grupo, Fecha, Hora y Sede van aqui ... */}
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
                    placeholder="Ej. 2026-06-15"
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
                    Hora y Sede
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-900/60 p-4 rounded-2xl border border-gray-800">
                {/* ... El bloque de equipo Local ... */}
                <div className="space-y-2">
                  <span className="text-xs text-emerald-400 font-bold tracking-wide uppercase">
                    Equipo Local
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      {...register("home")}
                      placeholder="País Local"
                      className="flex-grow bg-gray-900 border border-gray-700 rounded-xl p-2 text-sm text-white"
                    />
                    <input
                      type="text"
                      {...register("homeFlag")}
                      placeholder="Bandera"
                      className="w-16 bg-gray-900 border border-gray-700 rounded-xl p-2 text-center text-sm text-white"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {TEAM_PRESETS.map((team) => (
                      <button
                        key={`home-${team.name}`}
                        type="button"
                        onClick={() => {
                          setValue("home", team.name);
                          setValue("homeFlag", team.code);
                        }}
                        className="text-[11px] bg-gray-800 hover:bg-gray-700 text-gray-300 px-2 py-0.5 rounded-md border border-gray-700 transition"
                      >
                        <img
                          src={`https://flagcdn.com/w20/${team.code}.png`}
                          alt={`Bandera de ${team.name}`}
                          className="w-4 h-3 object-cover rounded-sm inline-block mr-1"
                        />
                        {team.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* ... El bloque de equipo Visitante ... */}
                <div className="space-y-2">
                  <span className="text-xs text-cyan-400 font-bold tracking-wide uppercase">
                    Equipo Visitante
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      {...register("away")}
                      placeholder="País Visitante"
                      className="flex-grow bg-gray-900 border border-gray-700 rounded-xl p-2 text-sm text-white"
                    />
                    <input
                      type="text"
                      {...register("awayFlag")}
                      placeholder="Bandera"
                      className="w-16 bg-gray-900 border border-gray-700 rounded-xl p-2 text-center text-sm text-white"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {TEAM_PRESETS.map((team) => (
                      <button
                        key={`away-${team.name}`}
                        type="button"
                        onClick={() => {
                          setValue("away", team.name);
                          setValue("awayFlag", team.code);
                        }}
                        className="text-[11px] bg-gray-800 hover:bg-gray-700 text-gray-300 px-2 py-0.5 rounded-md border border-gray-700 transition"
                      >
                        <img
                          src={`https://flagcdn.com/w20/${team.code}.png`}
                          alt={`Bandera de ${team.name}`}
                          className="w-4 h-3 object-cover rounded-sm inline-block mr-1"
                        />
                        {team.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={createMatchMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-6 rounded-xl shadow-md transition flex items-center gap-2 disabled:opacity-50"
                >
                  {createMatchMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Guardando...
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-4 h-4" /> Crear Partido
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* LISTADO: INGRESAR RESULTADOS REALES */}
      <div className="bg-gray-850 p-6 rounded-3xl border border-gray-700 shadow-lg">
        <h3 className="text-lg font-bold text-white mb-4">
          Ingresar Resultados Reales y Cerrar Partidos
        </h3>

        {isLoadingMatches ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            <p className="text-sm">Sincronizando fixture...</p>
          </div>
        ) : (
          <div className="space-y-3 grid grid-cols-1 lg:grid-cols-2 gap-5">
            {sortedMatches.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">
                No hay partidos registrados en la base de datos.
              </p>
            ) : (
              sortedMatches.map((match) => {
                // 1. Usamos _id directamente, ya que asi lo definimos en la interfaz Match
                const matchIdentifier = match._id;

                const isClosed =
                  match.actualHome !== null && match.actualAway !== null;

                // Leemos del estado temporal, o mostramos los valores reales si ya esta cerrado
                const currentLocalHome =
                  localScores[matchIdentifier]?.home ??
                  (match.actualHome !== null ? match.actualHome : "");
                const currentLocalAway =
                  localScores[matchIdentifier]?.away ??
                  (match.actualAway !== null ? match.actualAway : "");

                return (
                  <div
                    key={matchIdentifier}
                    className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex flex-col items-center justify-between gap-4 transition hover:border-gray-600"
                  >
                    <div className="flex justify-between md:items-start text-center md:text-left min-w-[200px]">
                      <span className="text-xs text-emerald-400 font-bold">
                        {/* Mostramos el matchId (ej. 1, 2, 3) visualmente */}
                        ID: {match.matchId} • {match.group}
                      </span>
                      <span className="text-xs text-gray-500">
                        {match.date} {match.time && `• ${match.time}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 bg-gray-900 px-6 py-2.5 rounded-2xl border border-gray-750">
                      <div className="flex items-center gap-2">
                        <img
                          src={`https://flagcdn.com/w20/${match.homeFlag}.png`}
                          alt={`Bandera de ${match.home}`}
                          className="w-12 h-auto shadow-md rounded-sm mb-2"
                        />
                        <span className="text-sm font-bold text-white hidden sm:inline-block w-20 text-right truncate">
                          {match.home}
                        </span>
                        <input
                          type="number"
                          min="0"
                          placeholder="-"
                          disabled={isClosed || closeMatchMutation.isPending}
                          value={currentLocalHome}
                          onChange={(e) =>
                            handleLocalScoreChange(
                              matchIdentifier,
                              "home",
                              e.target.value,
                            )
                          }
                          className="w-12 bg-gray-800 border border-gray-750 text-center rounded-lg py-1 text-sm font-black text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-50"
                        />
                      </div>

                      <span className="text-xs text-gray-600 font-black">
                        VS
                      </span>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          placeholder="-"
                          disabled={isClosed || closeMatchMutation.isPending}
                          value={currentLocalAway}
                          onChange={(e) =>
                            handleLocalScoreChange(
                              matchIdentifier,
                              "away",
                              e.target.value,
                            )
                          }
                          className="w-12 bg-gray-800 border border-gray-750 text-center rounded-lg py-1 text-sm font-black text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-50"
                        />
                        <span className="text-sm font-bold text-white hidden sm:inline-block w-20 truncate">
                          {match.away}
                        </span>
                        <img
                          src={`https://flagcdn.com/w20/${match.awayFlag}.png`}
                          alt={`Bandera de ${match.away}`}
                          className="w-12 h-auto shadow-md rounded-sm mb-2"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full xl:w-auto justify-between xl:justify-end">
                      {isClosed ? (
                        <span className="bg-amber-400/10 text-amber-300 font-bold px-4 py-2 rounded-xl border border-amber-400/20 flex items-center justify-center gap-2 text-xs w-[140px]">
                          <CheckCircle2 className="w-4 h-4" /> Finalizado
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={closeMatchMutation.isPending}
                          onClick={() => handleCloseMatch(matchIdentifier)}
                          className="bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/30 font-bold text-xs py-2 px-4 rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50 w-[140px]"
                        >
                          {closeMatchMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <SaveAll className="w-4 h-4" />
                          )}
                          Cerrar Partido
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={deleteMatchMutation.isPending}
                        onClick={() => handleDelete(matchIdentifier)}
                        title="Eliminar partido"
                        className="bg-red-950/40 hover:bg-red-900/60 text-red-400 p-2 rounded-xl border border-red-500/30 transition group disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
