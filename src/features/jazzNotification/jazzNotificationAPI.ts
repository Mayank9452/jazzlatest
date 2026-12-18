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

// Fetch Notifications
export const getJazzNotifications = async (offset: number = 0) => {
  const res = await fetch(jazzFrontendAPI.manageNotifications, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ offset }),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch notifications");
  }
  return await res.json();
};

// Delete Notification
export const postJazzDeleteNotification = async (notifyId: string | number) => {
  const encodedId = btoa(String(notifyId));
  const res = await fetch(jazzFrontendAPI.deleteNotification, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ notification_id: encodedId }),
  });
  if (!res.ok) {
    throw new Error("Failed to delete notification");
  }
  return await res.json();
};

// Clear All Notifications
export const postJazzClearNotifications = async () => {
  const res = await fetch(jazzFrontendAPI.clearNotifications, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error("Failed to clear notifications");
  }
  return await res.json();
};
