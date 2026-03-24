// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Load from localStorage on refresh
    const savedUser = localStorage.getItem("CURRENT_USER");
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const login = (user) => {
    localStorage.setItem("CURRENT_USER", JSON.stringify(user));
    localStorage.setItem("AUTH_TOKEN", "dummy_token");
    setCurrentUser(user);
  };

  const logout = () => {
    localStorage.removeItem("CURRENT_USER");
    localStorage.removeItem("AUTH_TOKEN");
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
