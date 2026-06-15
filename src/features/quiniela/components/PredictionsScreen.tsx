import { useState, useEffect, useMemo } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { calculateMatchPoints } from "@/utils/scoreCalculator";
import { Search, Save, Loader2, Lock, RefreshCw, XCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import { useMatches } from "../hooks/useMatches";
import { useUpdatePredictions } from "../hooks/usePredictions";
import { predictionService } from "../services/predictionService";

export const PredictionsScreen = () => {
  const { currentUser, updateUserPredictions } = useAuthStore();

  // 1. OBTENCION DE DATOS (React Query)
  // isFetching nos indica si hay una peticion en segundo plano, util para el boton de recarga.
  // refetch es la funcion para forzar la peticion al backend.
  const { data: matches = [], isLoading, isFetching, refetch } = useMatches();

  // Descomentado e implementado:
  const { mutateAsync: savePredictionsToBackend, isPending: isSaving } =
    useUpdatePredictions();

  // 2. ESTADOS DE FILTROS Y BUSQUEDA
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState("Todos");
  const [sortBy, setSortBy] = useState<"group" | "date">("date");

  // 3. ESTADO BORRADOR (DRAFT STATE)
  // Aqui guardamos los cambios temporales antes de mandarlos al backend.
  const [draftPredictions, setDraftPredictions] = useState<
    Record<string, { home: number | ""; away: number | "" }>
  >({});

  // 4. ESTADO DE ENFRIAMIENTO (COOLDOWN) PARA RECARGA
  const [refreshCooldown, setRefreshCooldown] = useState(0);

  // EFECTO DE SINCRONIZACION INICIAL
  // EFECTO 1: Hace la petición al backend una sola vez al cargar la vista.
  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        await predictionService.syncUserPredictions();
      } catch (error) {
        console.error("Error al sincronizar predicciones iniciales", error);
      }
    };

    fetchPredictions();
  }, []); // Array vacío para que corra solo al montar el componente

  // EFECTO 2: Setea las predicciones reales en el borrador (Inputs de la vista)
  // Cada vez que 'currentUser.predictions' se actualice (gracias al EFECTO 1),
  // este efecto llenará automáticamente los campos en pantalla.
  useEffect(() => {
    if (currentUser?.predictions) {
      // Hacemos una copia limpia para romper la referencia de memoria
      setDraftPredictions({ ...currentUser.predictions });
    } else {
      setDraftPredictions({});
    }
  }, [currentUser?.predictions]);

  // EFECTO DEL TEMPORIZADOR DE ENFRIAMIENTO
  // Reduce el contador en 1 cada segundo si es mayor a 0.
  useEffect(() => {
    if (refreshCooldown <= 0) return;
    const timer = setInterval(() => {
      setRefreshCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [refreshCooldown]);

  // LOGICA DE COMPARACION: VERIFICAR SI HAY CAMBIOS
  // Evaluamos si el borrador es distinto a la fuente de la verdad (Zustand).
  const hasChanges = useMemo(() => {
    const currentSaved = currentUser?.predictions || {};
    // Comparamos las llaves y valores del borrador con los guardados
    for (const matchId in draftPredictions) {
      const draft = draftPredictions[matchId];
      const saved = currentSaved[matchId] || { home: "", away: "" };
      if (draft.home !== saved.home || draft.away !== saved.away) {
        return true; // Encontramos al menos una diferencia
      }
    }
    return false;
  }, [draftPredictions, currentUser?.predictions]);

  // VALIDACION: Si no hay usuario, no renderizamos la vista.
  if (!currentUser) return null;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-emerald-500">
        <Loader2 className="w-10 h-10 animate-spin mb-4" />
        <p className="text-gray-400">Cargando partidos oficiales...</p>
      </div>
    );
  }

  // LOGICA DE FILTRADO
  // 1. Extraemos los grupos únicos y los ordenamos alfabéticamente
  const uniqueSortedGroups = Array.from(
    new Set(matches.map((m) => m.group)),
  ).sort((a, b) => a.localeCompare(b));
  const groups = ["Todos", ...uniqueSortedGroups];

  // 2. Filtramos los partidos y aplicamos el ordenamiento dinámico
  const filteredMatches = matches
    .filter((match) => {
      const matchesGroup =
        selectedGroupFilter === "Todos" || match.group === selectedGroupFilter;
      const matchesSearch =
        match.home.toLowerCase().includes(searchTerm.toLowerCase()) ||
        match.away.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesGroup && matchesSearch;
    })
    .sort((a, b) => {
      // MODO 1: ORDENAR POR FECHA
      if (sortBy === "date") {
        const dateComparison = a.date.localeCompare(b.date);
        // Si las fechas son iguales, ordenamos por hora
        if (dateComparison === 0) {
          const timeA = a.time || "";
          const timeB = b.time || "";
          const timeComparison = timeA.localeCompare(timeB);
          // Si la hora es igual, desempate por grupo
          if (timeComparison === 0) return a.group.localeCompare(b.group);
          return timeComparison;
        }
        return dateComparison;
      }

      // MODO 2: ORDENAR POR GRUPO (Comportamiento original)
      else {
        const groupComparison = a.group.localeCompare(b.group);
        if (groupComparison === 0) {
          return a.date.localeCompare(b.date);
        }
        return groupComparison;
      }
    });

  // MANEJADOR DE ACTUALIZACION MANUAL (BOTON RECARGAR)
  const handleManualRefresh = async () => {
    if (refreshCooldown > 0 || isFetching) return;

    await refetch(); // React Query hace la peticion por debajo
    setRefreshCooldown(60); // Inicia el bloqueo de 60 segundos
    toast.success("Partidos actualizados desde el servidor.");
  };

  // MANEJADOR DE INPUTS EN EL BORRADOR
  const handleInputChange = (
    matchId: string,
    field: "home" | "away",
    value: string,
  ) => {
    const parsedValue = value === "" ? "" : parseInt(value, 10);
    if (typeof parsedValue === "number" && parsedValue < 0) return;

    setDraftPredictions((prev) => ({
      ...prev,
      [matchId]: {
        ...(prev[matchId] || { home: "", away: "" }),
        [field]: parsedValue,
      },
    }));
  };

  // MANEJADOR PARA CANCELAR CAMBIOS
  const handleCancelChanges = () => {
    setDraftPredictions(currentUser.predictions || {});
    toast("Cambios descartados.", { icon: "undo" });
  };

  // MANEJADOR PRINCIPAL DE GUARDADO
  const handleGlobalSave = async () => {
    try {
      const currentSaved = currentUser.predictions || {};
      const payloadToBackend: Array<{
        matchId: string;
        homeScore: number;
        awayScore: number;
      }> = [];

      // 1. Construir el payload solo con los partidos modificados
      for (const matchId in draftPredictions) {
        const draft = draftPredictions[matchId];
        const saved = currentSaved[matchId] || { home: "", away: "" };

        // Si hay diferencia y ambos campos tienen un numero (no vacios)
        if (draft.home !== saved.home || draft.away !== saved.away) {
          // Buscamos el partido en los datos cacheados para obtener el _id de Mongo
          const matchData = matches.find((m) => m._id === matchId);

          if (matchData) {
            payloadToBackend.push({
              matchId: matchData._id, // ID hexadecimal de Mongo requerido por backend
              homeScore: draft.home === "" ? 0 : draft.home, // Convertimos "" a 0 para el backend
              awayScore: draft.away === "" ? 0 : draft.away, // Convertimos "" a 0 para el backend
            });
          }
        }
      }

      if (payloadToBackend.length === 0) {
        toast.error("Por favor completa los marcadores antes de guardar.");
        return;
      }

      // 2. Enviar al Backend (Descomentar al implementar el hook)
      await savePredictionsToBackend(payloadToBackend);

      // 3. Si el backend responde exitosamente, actualizamos la cache local (Zustand)
      // Iteramos sobre los cambios enviados y los consolidamos
      payloadToBackend.forEach((item) => {
        // Encontramos el matchId numerico asociado al _id de Mongo
        const matchData = matches.find((m) => m._id === item.matchId);
        if (matchData) {
          updateUserPredictions(matchData._id, "home", item.homeScore);
          updateUserPredictions(matchData._id, "away", item.awayScore);
        }
      });

      toast.success("Tus pronosticos han sido asegurados en el sistema.");
    } catch (error) {
      toast.error("Ocurrio un error al intentar guardar en el servidor.");
    }
  };

  return (
    <div className="space-y-6">
      {/* ENCABEZADO Y FILTROS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-850 p-4 rounded-2xl border border-gray-700 shadow-md">
        <div>
          <h2 className="text-xl font-bold text-white">
            Completa tus Pronosticos
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Introduce tu marcador estimado para cada encuentro.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* BOTON DE RECARGA CON COOLDOWN */}
          <button
            onClick={handleManualRefresh}
            disabled={refreshCooldown > 0 || isFetching}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-750 text-gray-300 px-3 py-1.5 rounded-lg border border-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold"
            title="Actualizar datos del servidor"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-emerald-500" : ""}`}
            />
            {refreshCooldown > 0 ? `Espera ${refreshCooldown}s` : "Actualizar"}
          </button>

          <div className="relative flex-grow md:flex-grow-0">
            <input
              type="text"
              placeholder="Buscar pais..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg py-1.5 px-3 pl-8 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full md:w-48 transition-all"
            />
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2.5" />
          </div>

          {/* NUEVO: SELECTOR DE ORDENAMIENTO */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "group" | "date")}
            className="bg-gray-800 border border-gray-700 rounded-lg py-1.5 px-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="group">Ordenar por Grupo</option>
            <option value="date">Ordenar por Fecha</option>
          </select>

          {/* SELECTOR DE FILTRO DE GRUPOS EXISTENTE */}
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

      {/* LISTADO DE TARJETAS DE PARTIDOS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMatches.map((match) => {
          // Leemos la informacion desde el BORRADOR, no desde Zustand directamente
          const pred = draftPredictions[match._id] || {
            home: "",
            away: "",
          };

          const isPlayed =
            match.actualHome !== null && match.actualAway !== null;
          const hasStarted = match.kickoffAt
            ? new Date() >= new Date(match.kickoffAt)
            : false;
          const isLocked = isPlayed || hasStarted;
          if (hasStarted && !isPlayed) {
            console.log("Hora actual:", new Date());
            console.log(
              "Hora de inicio del partido:",
              new Date(match.kickoffAt),
            );
          }

          // Calculamos los puntos en base a la informacion confirmada (Zustand), no del borrador
          const confirmedPred = currentUser.predictions[match._id] || {
            home: "",
            away: "",
          };
          const pointsEarned = isPlayed
            ? calculateMatchPoints(confirmedPred, match)
            : null;

          return (
            <div
              key={match._id}
              className="bg-gray-855 rounded-2xl border border-gray-750 shadow-md p-4 hover:border-emerald-600/40 transition-all duration-300 flex flex-col justify-between relative overflow-hidden"
            >
              {isLocked && !isPlayed && (
                <div
                  className="absolute top-3 right-3 text-red-400/50"
                  title="Partido en juego o finalizado"
                >
                  <Lock className="w-4 h-4" />
                </div>
              )}

              <div>
                <div className="flex justify-between items-center text-xs text-gray-400 mb-3 pb-2 border-b border-gray-800">
                  <span className="font-bold text-teal-400 tracking-wide">
                    {match.group}
                  </span>
                  <span className="text-gray-500">
                    {match.date} {match.time && `• ${match.time}`}
                  </span>
                </div>

                <div className="flex justify-between items-center gap-3 my-4">
                  {/* LOCAL */}
                  <div className="flex flex-col items-center flex-1">
                    <img
                      src={`https://flagcdn.com/w20/${match.homeFlag}.png`}
                      alt={`Bandera de ${match.home}`}
                      className="w-12 h-auto shadow-md rounded-sm mb-2"
                    />
                    <span className="text-sm font-bold text-center text-white line-clamp-1">
                      {match.home}
                    </span>
                    <input
                      key={`home-${match._id}`}
                      type="number"
                      min="0"
                      max="20"
                      placeholder="-"
                      disabled={isLocked || isSaving}
                      value={pred.home}
                      onChange={(e) =>
                        handleInputChange(match._id, "home", e.target.value)
                      }
                      className="w-14 bg-gray-800 border-2 border-gray-750 disabled:opacity-50 disabled:cursor-not-allowed hover:border-emerald-500 focus:border-emerald-500 text-center rounded-xl py-1.5 text-lg font-black text-white focus:outline-none mt-2 transition"
                    />
                  </div>

                  {/* VS / RESULTADO */}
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
                        {hasStarted ? "En Juego" : "Pendiente"}
                      </div>
                    )}
                  </div>

                  {/* VISITANTE */}
                  <div className="flex flex-col items-center flex-1">
                    <img
                      src={`https://flagcdn.com/w20/${match.awayFlag}.png`}
                      alt={`Bandera de ${match.away}`}
                      className="w-12 h-auto shadow-md rounded-sm mb-2"
                    />
                    <span className="text-sm font-bold text-center text-white line-clamp-1">
                      {match.away}
                    </span>
                    <input
                      key={`away-${match._id}`}
                      type="number"
                      min="0"
                      max="20"
                      placeholder="-"
                      disabled={isLocked || isSaving}
                      value={pred.away}
                      onChange={(e) =>
                        handleInputChange(match._id, "away", e.target.value)
                      }
                      className="w-14 bg-gray-800 border-2 border-gray-750 disabled:opacity-50 disabled:cursor-not-allowed hover:border-emerald-500 focus:border-emerald-500 text-center rounded-xl py-1.5 text-lg font-black text-white focus:outline-none mt-2 transition"
                    />
                  </div>
                </div>
              </div>

              {/* FOOTER */}
              <div className="flex justify-between items-center pt-2 mt-2 border-t border-gray-800/60 text-[11px] text-gray-500">
                <span className="truncate max-w-[130px]" title={match.stadium}>
                  {match.stadium}
                </span>
                {pointsEarned !== null ? (
                  <span className="font-bold px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {pointsEarned} pts
                  </span>
                ) : (
                  <span className="text-gray-600 font-medium flex items-center gap-1 text-[10px]">
                    Esperando resultado
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* RENDERIZADO CONDICIONAL DE BOTONES: Solo si hay cambios */}
      {hasChanges && (
        <div className="fixed bottom-6 left-0 right-0 flex justify-center z-50 pointer-events-none">
          <div className="bg-gray-900/90 backdrop-blur-md border border-gray-700 p-4 rounded-2xl shadow-2xl flex items-center gap-4 pointer-events-auto transform transition-all animate-in slide-in-from-bottom-5">
            <span className="text-sm text-gray-300 hidden md:inline-block">
              Tienes cambios sin guardar
            </span>

            <button
              onClick={handleCancelChanges}
              disabled={isSaving}
              className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 px-4 py-2.5 rounded-xl transition disabled:opacity-50"
            >
              <XCircle className="w-4 h-4" /> Cancelar
            </button>

            <button
              onClick={handleGlobalSave}
              disabled={isSaving}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-2.5 px-6 rounded-xl shadow-lg transition duration-200 flex items-center gap-2 disabled:opacity-70"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Guardar Marcadores
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
