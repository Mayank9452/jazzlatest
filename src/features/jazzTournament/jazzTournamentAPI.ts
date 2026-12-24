import { jazzFrontendAPI } from "@/config/config";

const getAuthHeaders = () => {
  const authToken = sessionStorage.getItem("authToken") || "";
  const headers: Record<string, string> = {
    "Accept": "application/json",
    "Content-Type": "application/json",
  };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  return headers;
};

const encodeBase64Id = (id: string | number): string => {
  const str = String(id).trim();
  if (/^\d+$/.test(str)) {
    return btoa(str);
  }
  try {
    if (btoa(atob(str)) === str) {
      return str;
    }
  } catch {
    // Fallback to encoding below
  }
  return btoa(str);
};

// Fetch Live Tournament
export const getJazzLiveTournament = async (tournamentId: string | number) => {
  const encodedId = encodeBase64Id(tournamentId);
  const res = await fetch(jazzFrontendAPI.liveTournament, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ tournament_id: encodedId }),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch live tournament details");
  }
  return await res.json();
};

// Play Live Tournament
export const postJazzPlayLiveTournament = async (tournamentId: string | number) => {
  const encodedId = encodeBase64Id(tournamentId);
  const res = await fetch(jazzFrontendAPI.playLiveTournament, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ tournament_id: encodedId }),
  });
  if (!res.ok) {
    throw new Error("Failed to play live tournament");
  }
  return await res.json();
};

// Update Live Tournament Score
export const postJazzLiveTournamentScore = async (
  tournamentId: string | number,
  gameId: string | number,
  playerProfileId: string | number
) => {
  const encodedId = encodeBase64Id(tournamentId);
  const res = await fetch(jazzFrontendAPI.updateLiveTournamentPlayerScore, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      tournament_id: encodedId,
      game_id: encodeBase64Id(gameId),
      skillpod_player_id: String(playerProfileId),
      redirect: "redirect_tournament",
    }),
  });
  if (!res.ok) {
    throw new Error("Failed to update live tournament score");
  }
  return await res.json();
};

// Tournament Leaderboard
export const getJazzTournamentLeaderboard = async (tournamentId: string | number) => {
  const encodedId = encodeBase64Id(tournamentId);
  const res = await fetch(jazzFrontendAPI.liveTournamentLeaderboard, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ tournament_id: encodedId }),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch tournament leaderboard");
  }
  return await res.json();
};
