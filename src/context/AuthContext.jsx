import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const emailVal = (email || "").trim().toLowerCase();
      const payload = {
        email: emailVal,
        username: emailVal,
        password: password || "",
      };
      let response;
      try {
        response = await api.post("/auth/login", payload);
      } catch (firstErr) {
        if (firstErr.response?.status === 404 && !firstErr.config?.url?.includes("/login")) {
          response = await api.post("/login", payload);
        } else {
          throw firstErr;
        }
      }
      const data = response.data;
      const token = data.token || data.accessToken;
      const rawUser = data.user || data;
      if (!token) {
        return { success: false, message: "Invalid response from server (no token)" };
      }

      const userData = { ...rawUser };
      if (userData.role) userData.role = String(userData.role).toLowerCase();

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);

      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || (error.response?.status === 401 ? "Invalid email or password" : "Login failed");
      return {
        success: false,
        message: msg,
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};