import { jazzFrontendAPI } from "@/config/config";

// Fetch History
export const getJazzHistory = async (offset: number = 0) => {
  const authToken = sessionStorage.getItem("authToken") || "";
  const headers: Record<string, string> = {
    "Accept": "application/json",
    "Content-Type": "application/json",
  };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }

  const res = await fetch(jazzFrontendAPI.tournamentHistory, {
    method: "POST",
    headers,
    body: JSON.stringify({ offset }),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch tournament history");
  }
  return await res.json();
};
