export const RulesScreen = () => {
  return (
    <div className="bg-gray-850 p-6 rounded-3xl border border-gray-700 shadow-xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">
          Reglamento Oficial de la Quiniela
        </h2>
        <p className="text-sm text-gray-400">
          Establece bases justas para que todos compitan bajo los mismos
          parámetros.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800 p-5 rounded-2xl border border-gray-750">
          <h3 className="font-bold text-amber-300 text-lg mb-3 flex items-center gap-2">
            ⚽ Sistema de Puntuación
          </h3>
          <ul className="space-y-4 text-sm text-gray-300">
            <li className="flex gap-3">
              <span className="bg-emerald-500 text-emerald-950 w-6 h-6 rounded-full flex items-center justify-center font-black text-xs shrink-0">
                3
              </span>
              <div>
                <strong className="text-white block">Marcador Exacto</strong> Si
                pronosticas 2-1 y termina 2-1.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="bg-cyan-500 text-cyan-950 w-6 h-6 rounded-full flex items-center justify-center font-black text-xs shrink-0">
                1
              </span>
              <div>
                <strong className="text-white block">
                  Acertar el Ganador/Empate
                </strong>{" "}
                Si pronosticas 2-1 y termina 1-0.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="bg-red-500 text-red-950 w-6 h-6 rounded-full flex items-center justify-center font-black text-xs shrink-0">
                0
              </span>
              <div>
                <strong className="text-white block">Sin Puntos</strong> Si no
                se acierta ni ganador ni marcador.
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
