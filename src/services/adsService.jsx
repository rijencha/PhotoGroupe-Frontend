const API_BASE = "http://localhost:8080/api/users/ads";

const getAuthHeaders = () => {
  const token = localStorage.getItem("AUTH_TOKEN");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const getJsonAuthHeaders = () => {
  const token = localStorage.getItem("AUTH_TOKEN");
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

export const createBanner = async ({ image, title, targetUrl, slot, days }) => {
  const formData = new FormData();
  formData.append("image", image);
  formData.append("title", title);
  formData.append("targetUrl", targetUrl);
  formData.append("slot", slot);
  formData.append("days", days);

  const response = await fetch(`${API_BASE}/banners`, {
    method: "POST",
    headers: getAuthHeaders(), // no Content-Type — browser sets multipart boundary
    body: formData,
  });

  if (!response.ok) {
    let message = "Failed to create banner.";
    try {
      const err = await response.json();
      if (err?.message) message = err.message;
    } catch {}
    throw new Error(message);
  }
  return await response.json();
};

export const getActiveBanners = async (slot) => {
  const response = await fetch(`${API_BASE}/banners?slot=${slot}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error("Failed to fetch banners.");
  return await response.json();
};

// Boosts — backend takes @RequestParam int days (query param, no body)
export const createBoost = async (days) => {
  const response = await fetch(`${API_BASE}/boosts?days=${days}`, {
    method: "POST",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    let message = "Failed to create boost.";
    try {
      const err = await response.json();
      if (err?.message) message = err.message;
    } catch {}
    throw new Error(message);
  }
  return await response.json();
};

export const getBoostHistory = async () => {
  const response = await fetch(`${API_BASE}/boosts/history`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    let message = "Failed to fetch boost history.";
    try {
      const err = await response.json();
      if (err?.message) message = err.message;
    } catch {}
    throw new Error(message);
  }
  return await response.json();
};