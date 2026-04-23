import React, { createContext, useState, useContext, useEffect } from "react";
import toast from "react-hot-toast";
import { fetchData, postData } from "../api/apiService";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem("token"));

  useEffect(() => {
    if (token) {
      verifyToken();
    } else {
      setLoading(false);
    }
  }, [token]);

  const verifyToken = async () => {
    try {
      const response = await fetchData("/auth/profile");
      if (response?.user) {
        setUser(response.user);
        setProfile(response.profile);
      }
    } catch (error) {
      console.error("Token verification failed");
      localStorage.removeItem("token");
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await postData("/auth/login", { email, password });
      if (response?.token) {
        localStorage.setItem("token", response.token);
        setToken(response.token);
        setUser(response.user);
        setProfile(response.profile);
        toast.success("Logged in successfully!");
        return true;
      }
      return false;
    } catch (error) {
      toast.error(error?.response?.data?.error || "Login failed");
      return false;
    }
  };

  const register = async (userData) => {
    try {
      const response = await postData("/auth/register", userData);
      if (response?.token) {
        localStorage.setItem("token", response.token);
        setToken(response.token);
        setUser(response.user);
        toast.success("Registered successfully!");
        return true;
      }
      return false;
    } catch (error) {
      toast.error(error?.response?.data?.error || "Registration failed");
      return false;
    }
  };

  const logout = async () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setProfile(null);
    toast.success("Logged out");
  };

  const updateProfile = async (data) => {
    try {
      const response = await putData("/profile/me", data);
      if (response.success) {
        setProfile(response.profile);
        toast.success("Profile updated!");
        return true;
      }
    } catch (error) {
      toast.error("Update failed");
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        login,
        register,
        logout,
        updateProfile,
        loading,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};