import React, { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("rdx_user") || "null"); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("rdx_token");
    if (token) {
      authApi.me().then((u) => { setUser(u); localStorage.setItem("rdx_user", JSON.stringify(u)); })
        .catch(() => { setUser(null); localStorage.removeItem("rdx_token"); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username, password, remember) => {
    const res = await authApi.login({ username, password, remember_me: remember });
    localStorage.setItem("rdx_token", res.token);
    localStorage.setItem("rdx_user", JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem("rdx_token");
    localStorage.removeItem("rdx_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
