/**
 * API Client for Campaign Management Backend
 * Handles JWT authentication, request/response interceptors, and campaign CRUD operations
 */

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const getApiBaseUrl = () => API_URL;

// Token Management
export const tokenStorage = {
  getToken: () => localStorage.getItem("auth_token"),
  setToken: (token) => localStorage.setItem("auth_token", token),
  removeToken: () => localStorage.removeItem("auth_token"),
};

// Helper function to build headers with auth
const getAuthHeaders = () => {
  const token = tokenStorage.getToken();
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// API request wrapper with error handling
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_URL}${endpoint}`;
  const headers = getAuthHeaders();

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    // Handle 401 - Unauthorized (token expired or invalid)
    if (response.status === 401) {
      tokenStorage.removeToken();
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }

    let data;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const message =
        data?.error ||
        data?.message ||
        data?.error_message ||
        (typeof data === "string" ? data : null) ||
        `HTTP ${response.status}`;
      const error = new Error(message);
      error.status = response.status;
      error.details = data?.details || data?.errors;
      throw error;
    }

    return data;
  } catch (error) {
    console.error("API Request Error:", error);
    throw error;
  }
};

// Auth Endpoints
export const authAPI = {
  login: async (email, password) => {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    // Backend returns access_token, we store it as auth_token
    const token = data.access_token || data.token;
    if (token) {
      tokenStorage.setToken(token);
    }
    return data;
  },

  signup: async (fullName, email, password) => {
    const data = await apiRequest("/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        full_name: fullName,
        email,
        password,
      }),
    });
    // Backend returns access_token, we store it as auth_token
    const token = data.access_token || data.token;
    if (token) {
      tokenStorage.setToken(token);
    }
    return data;
  },

  logout: () => {
    tokenStorage.removeToken();
  },
};

// Campaign Endpoints
export const campaignAPI = {
  // Get all campaigns with optional filtering
  list: async (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append("page", params.page);
    if (params.limit) queryParams.append("limit", params.limit);
    if (params.status) queryParams.append("status", params.status);
    if (params.client) queryParams.append("client", params.client);
    if (params.search) queryParams.append("search", params.search);
    if (params.sort_by) queryParams.append("sort_by", params.sort_by);
    if (params.sort_order) queryParams.append("sort_order", params.sort_order);

    const query = queryParams.toString() ? `?${queryParams.toString()}` : "";
    return apiRequest(`/campaigns${query}`, { method: "GET" });
  },

  // Get single campaign by ID
  get: async (id) => {
    return apiRequest(`/campaigns/${id}`, { method: "GET" });
  },

  // Create new campaign
  create: async (campaignData) => {
    return apiRequest("/campaigns", {
      method: "POST",
      body: JSON.stringify(campaignData),
    });
  },

  // Update campaign by ID
  update: async (id, campaignData) => {
    return apiRequest(`/campaigns/${id}`, {
      method: "PUT",
      body: JSON.stringify(campaignData),
    });
  },

  // Delete (soft delete) campaign by ID
  delete: async (id) => {
    return apiRequest(`/campaigns/${id}`, { method: "DELETE" });
  },

  getAlertRules: async (id) => {
    return apiRequest(`/campaigns/${id}/alert-rules`, { method: "GET" });
  },

  updateAlertRules: async (id, ruleData) => {
    return apiRequest(`/campaigns/${id}/alert-rules`, {
      method: "PUT",
      body: JSON.stringify(ruleData),
    });
  },

  // Get top campaigns by ROAS (Return on Ad Spend)
  getTopRoas: async () => {
    return apiRequest("/campaigns/analytics/top-roas", { method: "GET" });
  },
};

export const notificationAPI = {
  list: async () => {
    return apiRequest("/notifications", { method: "GET" });
  },

  markRead: async (id) => {
    return apiRequest(`/notifications/${id}/read`, {
      method: "PATCH",
      body: JSON.stringify({ is_read: true }),
    });
  },
};

// Health check for API availability
export const healthCheck = async () => {
  try {
    return await apiRequest("/health", { method: "GET" });
  } catch (error) {
    console.error("Health check failed:", error);
    return null;
  }
};
