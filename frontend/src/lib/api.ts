import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  withCredentials: true, // Browser ko httpOnly refreshToken cookie bhejne ke liye zaroori
});

api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("jsa_access_token");
  if (accessToken && accessToken !== "demo-token") {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((p) => {
    if (error) p.reject(error);
    else if (token) p.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Agar server crash/offline hai (!error.response) ya 500 error hai, to refresh/logout mat karein
    if (!error.response || error.response.status >= 500) {
      return Promise.reject(error);
    }

    if (
      error.response.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/refresh-token")
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (newToken: string) => {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              resolve(api(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(
          `${BASE_URL}/auth/refresh-token`,
          {},
          { withCredentials: true }
        );

        const newAccessToken = res.data?.data?.accessToken || res.data?.accessToken;
        if (!newAccessToken) {
          throw new Error("No accessToken returned");
        }

        localStorage.setItem("jsa_access_token", newAccessToken);
        processQueue(null, newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError: any) {
        processQueue(refreshError, null);

        // Sirf tabhi logout karein jab refresh endpoint explicitly 401/403 de
        const status = refreshError?.response?.status;
        if (status === 401 || status === 403) {
          localStorage.removeItem("jsa_access_token");
          localStorage.removeItem("jsa_crm_user");
          // Hard reload (window.location.href) ki jagah custom event bhejein
          window.dispatchEvent(new Event("jsa:auth-expired"));
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;