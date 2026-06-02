import { User } from "@/store/useAuthStore";
import { Match } from "./types";

export const calculateMatchPoints = (
  prediction: { home: number | ""; away: number | "" } | undefined,
  actual: Match,
): number => {
  if (!prediction || prediction.home === "" || prediction.away === "") return 0;
  if (actual.actualHome === null || actual.actualAway === null) return 0;

  const predHome = Number(prediction.home);
  const predAway = Number(prediction.away);
  const actHome = actual.actualHome;
  const actAway = actual.actualAway;

  // 1. Marcador exacto: 3 puntos
  if (predHome === actHome && predAway === actAway) {
    return 3;
  }

  // 2. Acertar el ganador / empate: 1 punto
  const predResult =
    predHome > predAway ? "H" : predHome < predAway ? "A" : "D";
  const actResult = actHome > actAway ? "H" : actHome < actAway ? "A" : "D";

  if (predResult === actResult) {
    return 1;
  }

  return 0;
};

export const getUserTotalPoints = (user: User, matches: Match[]): number => {
  return matches.reduce((total, match) => {
    const pred = user.predictions[matches.indexOf(match)];
    return total + calculateMatchPoints(pred, match);
  }, 0);
};

export const getUserStats = (user: User, matches: Match[]) => {
  let exacts = 0;
  let outcomes = 0;
  let missed = 0;
  let predictedCount = 0;

  matches.forEach((match, index) => {
    const pred = user.predictions[index];
    if (pred && pred.home !== "" && pred.away !== "") {
      predictedCount++;
      if (match.actualHome !== null && match.actualAway !== null) {
        const points = calculateMatchPoints(pred, match);
        if (points === 3) exacts++;
        else if (points === 1) outcomes++;
        else missed++;
      }
    }
  });

  return {
    exacts,
    outcomes,
    missed,
    predictedCount,
    totalMatches: matches.length,
  };
};
