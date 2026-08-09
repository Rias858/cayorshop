import axios from "axios";

// Instance publique / client : utilisée pour le catalogue, le panier, le
// compte client. Attache le token client s'il existe.
export const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("cayorshop_customer_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Instance admin : utilisée uniquement par l'espace d'administration.
export const adminApi = axios.create({ baseURL: "/api" });

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("cayorshop_admin_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirige vers la connexion admin si le token expire
adminApi.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && window.location.pathname.startsWith("/admin")) {
      localStorage.removeItem("cayorshop_admin_token");
      localStorage.removeItem("cayorshop_admin");
      if (!window.location.pathname.includes("/admin/login")) {
        window.location.href = "/admin/login";
      }
    }
    return Promise.reject(err);
  }
);

// Instance livreur : utilisée uniquement par le portail livreur.
export const delivererApi = axios.create({ baseURL: "/api" });

delivererApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("cayorshop_deliverer_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

delivererApi.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && window.location.pathname.startsWith("/livreur")) {
      localStorage.removeItem("cayorshop_deliverer_token");
      localStorage.removeItem("cayorshop_deliverer");
      if (!window.location.pathname.includes("/livreur/login")) {
        window.location.href = "/livreur/login";
      }
    }
    return Promise.reject(err);
  }
);

export default api;
