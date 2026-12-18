import { jazzFrontendAPI } from "@/config/config";

const formatTestId = (id: string | number) => {
  const str = String(id).trim();
  // Check if it's already a valid base64 string
  try {
    if (str.length >= 4 && btoa(atob(str)) === str) {
      return str;
    }
  } catch {}
  return btoa(str);
};

// Generate Auth Token via testUser API (POST /apis/v1/testUser)
// Stores authToken in sessionStorage
export const postJazzTestUser = async (testIdParam?: number | string) => {
  const urlParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const urlTestId = urlParams?.get("testId");

  if (urlTestId) {
    sessionStorage.setItem("testId", urlTestId);
  }

  const rawTestId =
    testIdParam ||
    urlTestId ||
    sessionStorage.getItem("testId") ||
    sessionStorage.getItem("userId") ||
    "Mg==";

  const encodedId = formatTestId(rawTestId);

  const res = await fetch(jazzFrontendAPI.testUser, {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id: encodedId }),
  });

  if (!res.ok) {
    throw new Error("Failed to generate test user token");
  }

  const json = await res.json();
  const token = json?.data?.authToken;
  const returnedUserId = json?.data?.userId;

  if (token) {
    sessionStorage.setItem("authToken", token);
  }

  if (returnedUserId) {
    try {
      const decoded = atob(returnedUserId);
      sessionStorage.setItem("userId", decoded);
    } catch {
      sessionStorage.setItem("userId", String(returnedUserId));
    }
  }
  return json;
};

// Fetch homepage data via SiteAPI_V1/index_api using Bearer token from sessionStorage
export const getJazzIndexApi = async (token?: string) => {
  const authToken = token || sessionStorage.getItem("authToken") || "";

  const headers: Record<string, string> = {
    "Accept": "application/json",
  };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }

  const res = await fetch(jazzFrontendAPI.homepage, {
    method: "GET",
    headers,
  });

  if (!res.ok) {
    throw new Error("Failed to fetch index_api data");
  }

  const json = await res.json();
  if (!sessionStorage.getItem("authToken") && json?.data?.authToken) {
    sessionStorage.setItem("authToken", json.data.authToken);
  }
  return json;
};

// Fetch homepage data:
// 1. Takes testId from URL (e.g. ?testId=Mg==) or param
// 2. Calls testUser to obtain the authToken and saves it to sessionStorage
// 3. Injects authToken into Authorization header: Bearer <authToken> for SiteAPI_V1/index_api
export const getJazzHomepageData = async (testIdParam?: number | string) => {
  const urlParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const urlTestId = urlParams?.get("testId");

  if (urlTestId) {
    sessionStorage.setItem("testId", urlTestId);
  }

  const activeTestId =
    testIdParam ||
    urlTestId ||
    sessionStorage.getItem("testId") ||
    "Mg==";

  // 1. Call testUser to obtain the authToken and store in sessionStorage
  let authToken = sessionStorage.getItem("authToken");

  try {
    const tokenRes = await postJazzTestUser(activeTestId);
    if (tokenRes?.data?.authToken) {
      authToken = tokenRes.data.authToken;
    }
  } catch (tokenErr) {
    console.warn("Could not obtain token via testUser, attempting index_api with existing token:", tokenErr);
  }

  // 2. Request homepage index_api with Authorization: Bearer <authToken>
  try {
    const homeRes = await getJazzIndexApi(authToken || undefined);
    return homeRes;
  } catch (indexErr) {
    console.warn("Failed to fetch index_api, falling back to legacy homepageData:", indexErr);
    const fallbackId = sessionStorage.getItem("userId") || "2";
    const fallbackRes = await fetch(jazzFrontendAPI.homepageData(fallbackId));
    if (!fallbackRes.ok) {
      throw new Error("Failed to fetch homepage data");
    }
    return await fallbackRes.json();
  }
};

// Fetch suggested games
export const getJazzSuggestedGames = async () => {
  const userId = sessionStorage.getItem("userId") || "1";
  const body = new URLSearchParams({
    user_id: String(userId),
    game_type: "suggested",
  });

  const res = await fetch(jazzFrontendAPI.suggestedGames, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!res.ok) {
    throw new Error("Failed to fetch suggested games");
  }
  return await res.json();
};

// Fetch instant games
export const getJazzInstantGames = async () => {
  const userId = sessionStorage.getItem("userId") || "1";
  const body = new URLSearchParams({
    user_id: String(userId),
    game_type: "genre",
  });

  const res = await fetch(jazzFrontendAPI.instantGames, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!res.ok) {
    throw new Error("Failed to fetch instant games");
  }
  return await res.json();
};

// Fetch trending/random games
export const getJazzRandomGames = async () => {
  const authToken = sessionStorage.getItem("authToken") || "";
  const headers: Record<string, string> = {
    "Accept": "application/json",
  };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  const res = await fetch(jazzFrontendAPI.trendingGamesList, {
    method: "GET",
    headers,
  });
  if (!res.ok) {
    throw new Error("Failed to fetch trending games");
  }
  return await res.json();
};
