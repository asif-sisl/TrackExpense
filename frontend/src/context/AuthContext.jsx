import { createContext, useContext, useEffect, useState } from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    let active = true;

    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);

    const initializeAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        if (active) {
          setUser(response.data.user);
        }
      } catch (error) {
        if (active) {
          setUser(null);

          if (error.response?.status === 401) {
            localStorage.removeItem("token");
          } else {
            setSessionError(
              "Unable to connect to the server. Please refresh to retry.",
            );
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    initializeAuth();

    return () => {
      active = false;

      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, []);

  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);

    const { user, token } = response.data;

    localStorage.setItem("token", token);

    setUser(user);
    setSessionError("");

    return user;
  };

  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);

    const { user, token } = response.data;

    localStorage.setItem("token", token);

    setUser(user);
    setSessionError("");

    return user;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setSessionError("");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionError,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};
