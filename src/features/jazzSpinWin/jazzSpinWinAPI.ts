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

// Fetch Spin-Win info
export const getJazzSpinWinInfo = async () => {
  const res = await fetch(jazzFrontendAPI.spinWheel, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch Spin Win info");
  }
  return await res.json();
};

// Fetch Spin JSON
export const getJazzSpinJSON = async () => {
  const res = await fetch(jazzFrontendAPI.getSpinJSON, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch Spin JSON");
  }
  return await res.json();
};

// Process Spin Win
export const postJazzProcessSpinWin = async (wheelId: string | number) => {
  const res = await fetch(jazzFrontendAPI.processSpinWin, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ wheel_id: String(wheelId) }),
  });
  if (!res.ok) {
    throw new Error("Failed to process Spin Win");
  }
  return await res.json();
};
