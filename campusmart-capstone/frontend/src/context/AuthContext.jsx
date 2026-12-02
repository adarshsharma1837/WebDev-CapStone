import { createContext, useContext, useState } from "react";
import axiosClient from "../api/axiosClient";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("campusmart_user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email, password) => {
    const { data } = await axiosClient.post("/auth/login", { email, password });
    localStorage.setItem("campusmart_token", data.data.token);
    localStorage.setItem("campusmart_user", JSON.stringify(data.data.user));
    setUser(data.data.user);
    return data.data.user;
  };

  const register = async (payload) => {
    const { data } = await axiosClient.post("/auth/register", payload);
    localStorage.setItem("campusmart_token", data.data.token);
    localStorage.setItem("campusmart_user", JSON.stringify(data.data.user));
    setUser(data.data.user);
    return data.data.user;
  };

  const updateStoredUser = (updatedUser) => {
    localStorage.setItem("campusmart_user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const logout = () => {
    localStorage.removeItem("campusmart_token");
    localStorage.removeItem("campusmart_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateStoredUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
