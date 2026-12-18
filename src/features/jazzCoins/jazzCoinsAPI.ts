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

// Fetch reward coins info
export const getJazzRewardCoins = async () => {
  const res = await fetch(jazzFrontendAPI.redeemCoins, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch reward coins data");
  }
  return await res.json();
};

// Convert reward coins
export const postJazzConvertRewardCoins = async (inputRedeemCoins: string | number) => {
  const res = await fetch(jazzFrontendAPI.convertRewardCoins, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      redeem_coins_value: Number(inputRedeemCoins),
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to convert reward coins");
  }
  return await res.json();
};
