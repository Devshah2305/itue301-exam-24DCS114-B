
import { createContext, useContext, useState } from "react";
import { apiRequest } from "../api/client";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem("customer");
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("token") || null
  );

  const role = customer?.role || null;

  const login = async (email, password) => {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    setCustomer(data.customer);
    setToken(data.token);

    localStorage.setItem("customer", JSON.stringify(data.customer));
    localStorage.setItem("token", data.token);

    return data;
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);

    localStorage.removeItem("customer");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{ customer, token, role, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
