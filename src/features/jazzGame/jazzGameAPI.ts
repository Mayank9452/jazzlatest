import { jazzFrontendAPI } from "@/config/config";

// Play game
export const postJazzPlayGame = async (
  gameId: string | number,
  type = "free_game"
) => {
  const encodedId = btoa(String(gameId));
  const authToken = sessionStorage.getItem("authToken") || "";
  const headers: Record<string, string> = {
    "Accept": "application/json",
    "Content-Type": "application/json",

  };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }

  const res = await fetch(jazzFrontendAPI.playGame, {
    method: "POST",
    headers,
    credentials: "include", // Important: Send and receive PHP session cookie
    body: JSON.stringify({
      game_id: encodedId,
      type,
    }),
  });
  if (!res.ok) {
    throw new Error("Failed to play game");
  }
  return await res.json();
};
