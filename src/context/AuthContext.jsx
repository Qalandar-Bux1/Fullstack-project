import React, { createContext, useContext, useEffect, useState } from "react";
import { authAPI, tokenStorage } from "../utils/api";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is already logged in on mount
  useEffect(() => {
    const token = tokenStorage.getToken();
    if (token) {
      // If token exists, we assume user is logged in
      // In a real app, you might validate the token or fetch user profile
      setUser({ authenticated: true });
    }
    setLoading(false);
  }, []);

  // Listen for unauthorized events (token expired)
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setError("Your session has expired. Please log in again.");
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    try {
      setError(null);
      const response = await authAPI.login(email, password);
      setUser({
        authenticated: true,
        email: response.user?.email,
        full_name: response.user?.full_name,
      });
      return response;
    } catch (err) {
      const errorMessage = err.details
        ? err.details.map((d) => d.message).join(", ")
        : err.message || "Login failed";
      setError(errorMessage);
      throw err;
    }
  };

  const signup = async (fullName, email, password) => {
    try {
      setError(null);
      const response = await authAPI.signup(fullName, email, password);
      setUser({
        authenticated: true,
        email: response.user?.email,
        full_name: response.user?.full_name,
      });
      return response;
    } catch (err) {
      const errorMessage = err.details
        ? err.details.map((d) => d.message).join(", ")
        : err.message || "Signup failed";
      setError(errorMessage);
      throw err;
    }
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
    setError(null);
  };

  const isAuthenticated = !!user?.authenticated;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        signup,
        logout,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
