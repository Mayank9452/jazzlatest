import { jazzFrontendAPI, IGPL_AUTH_HEADER } from "@/config/config";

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

// Fetch IGPL categories
export const getIgplCategories = async () => {
  const res = await fetch(jazzFrontendAPI.categories, {
    headers: {
      Authorization: IGPL_AUTH_HEADER,
    },
  });
  if (!res.ok) {
    throw new Error("Failed to fetch IGPL categories");
  }
  return await res.json();
};

// Fetch Jazz games page categories
export const getJazzGamesPageCategories = async () => {
  const res = await fetch(jazzFrontendAPI.getAllCategoriesGames, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch games page categories");
  }
  return await res.json();
};

// View all games by category
export const getJazzCategoryGames = async (categoryName: string) => {
  const res = await fetch(jazzFrontendAPI.getGamesList, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ category_name: categoryName }),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch category games");
  }
  return await res.json();
};
