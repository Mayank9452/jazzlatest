import { jazzFrontendAPI } from "@/config/config";

const getAuthHeaders = (includeContentType = false) => {
  const authToken = sessionStorage.getItem("authToken") || "";
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (includeContentType) {
    headers["Content-Type"] = "application/json";
  }
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  return headers;
};

// Fetch list of player target games
export const getJazzPlayerTargets = async () => {
  const res = await fetch(jazzFrontendAPI.getPlayerTargets, {
    method: "GET",
    headers: getAuthHeaders(false),
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error("Failed to fetch player targets");
  }
  return await res.json();
};

// Fetch specific target game info
export const postJazzTargetInfo = async (
  gameId: string | number,
  type = "target"
) => {
  const encodedId = btoa(String(gameId));
  const res = await fetch(jazzFrontendAPI.getTargetInfo, {
    method: "POST",
    headers: getAuthHeaders(true),
    credentials: "include",
    body: JSON.stringify({
      game_id: encodedId,
      type,
    }),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch target game info");
  }
  return await res.json();
};

// Exit target game mode when user clicks back/exit
export const postJazzExitTargetMode = async (
  gameboostId: string | number,
  saveScoreTime: string,
  type = "target"
) => {
  const encodedId = btoa(String(gameboostId));
  const res = await fetch(jazzFrontendAPI.exitTargetMode, {
    method: "POST",
    headers: getAuthHeaders(true),
    credentials: "include",
    body: JSON.stringify({
      gameboost_id: encodedId,
      saveScoreTime,
      type,
    }),
  });
  if (!res.ok) {
    throw new Error("Failed to exit target mode");
  }
  return await res.json();
};
