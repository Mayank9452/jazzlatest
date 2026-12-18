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

// Fetch Manage Profile
export const getJazzProfileInfo = async () => {
  const res = await fetch(jazzFrontendAPI.manageProfile, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch profile details");
  }
  return await res.json();
};

// Fetch Update Profile Image
export const getJazzProfileImages = async () => {
  const res = await fetch(jazzFrontendAPI.setProfileImage, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch profile images");
  }
  return await res.json();
};

// Change Profile Image
export const postJazzProfileImageChange = async (imageId: string | number) => {
  const encodedId = btoa(String(imageId));
  const res = await fetch(jazzFrontendAPI.setProfileImage, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ image_id: encodedId }),
  });
  if (!res.ok) {
    throw new Error("Failed to change profile image");
  }
  return await res.json();
};
