import { createContext, useContext, useState } from "react";
import api, { adminApi, delivererApi } from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    const raw = localStorage.getItem("cayorshop_customer");
    return raw ? JSON.parse(raw) : null;
  });
  const [admin, setAdmin] = useState(() => {
    const raw = localStorage.getItem("cayorshop_admin");
    return raw ? JSON.parse(raw) : null;
  });
  const [deliverer, setDeliverer] = useState(() => {
    const raw = localStorage.getItem("cayorshop_deliverer");
    return raw ? JSON.parse(raw) : null;
  });

  // ---------------------------------------------------------------------
  // Client
  // ---------------------------------------------------------------------
  async function loginCustomer(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("cayorshop_customer_token", data.token);
    localStorage.setItem("cayorshop_customer", JSON.stringify(data.customer));
    setCustomer(data.customer);
    return data.customer;
  }

  async function registerCustomer(payload) {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("cayorshop_customer_token", data.token);
    localStorage.setItem("cayorshop_customer", JSON.stringify(data.customer));
    setCustomer(data.customer);
    return data.customer;
  }

  function logoutCustomer() {
    localStorage.removeItem("cayorshop_customer_token");
    localStorage.removeItem("cayorshop_customer");
    setCustomer(null);
  }

  function updateCustomerLocal(updated) {
    localStorage.setItem("cayorshop_customer", JSON.stringify(updated));
    setCustomer(updated);
  }

  // ---------------------------------------------------------------------
  // Admin
  // ---------------------------------------------------------------------
  async function loginAdmin(email, password) {
    const { data } = await adminApi.post("/auth/admin/login", { email, password });
    localStorage.setItem("cayorshop_admin_token", data.token);
    localStorage.setItem("cayorshop_admin", JSON.stringify(data.admin));
    setAdmin(data.admin);
    return data.admin;
  }

  function logoutAdmin() {
    localStorage.removeItem("cayorshop_admin_token");
    localStorage.removeItem("cayorshop_admin");
    setAdmin(null);
  }

  // ---------------------------------------------------------------------
  // Livreur
  // ---------------------------------------------------------------------
  async function loginDeliverer(phone, password) {
    const { data } = await delivererApi.post("/auth/deliverer/login", { phone, password });
    localStorage.setItem("cayorshop_deliverer_token", data.token);
    localStorage.setItem("cayorshop_deliverer", JSON.stringify(data.deliverer));
    setDeliverer(data.deliverer);
    return data.deliverer;
  }

  function logoutDeliverer() {
    localStorage.removeItem("cayorshop_deliverer_token");
    localStorage.removeItem("cayorshop_deliverer");
    setDeliverer(null);
  }

  return (
    <AuthContext.Provider
      value={{
        customer,
        admin,
        deliverer,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        updateCustomerLocal,
        loginAdmin,
        logoutAdmin,
        loginDeliverer,
        logoutDeliverer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans un AuthProvider");
  return ctx;
}
