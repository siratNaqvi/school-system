import { createContext, useContext, useState, useEffect, useRef } from "react";
import axiosClient from "../api/axiosClient.js";

const AuthContext = createContext({
  user: null,
  token: null,
  login: (email, password) => {},
  logout: () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("ACCESS_TOKEN"));
  const [isValidating, setIsValidating] = useState(!!localStorage.getItem("ACCESS_TOKEN"));
  const hasInitializedRef = useRef(false);

  const login = async (email, password) => {
    try {
      const response = await axiosClient.post("/auth/login", { email, password });
      const { access_token, user } = response.data;
      
      setToken(access_token);
      setUser(user);
      localStorage.setItem("ACCESS_TOKEN", access_token);
      setIsValidating(false);
      
      return { success: true, role: user.role };
    } catch (error) {
      console.error("Login Failed:", error);
      setIsValidating(false);
      return { 
        success: false, 
        message: error.response?.data?.error || "Login failed" 
      };
    }
  };

  const logout = () => {
      setUser(null);
      setToken(null);
      localStorage.removeItem("ACCESS_TOKEN");
      setIsValidating(false);
  };

  useEffect(() => {
    const initializeAuth = async () => {
      if (hasInitializedRef.current) return;
      hasInitializedRef.current = true;

      const savedToken = localStorage.getItem("ACCESS_TOKEN");
      
      if (savedToken && !user) {
        try {
          console.log("Validating stored token...");
          const response = await axiosClient.get('/auth/me');
          console.log("Token validation successful:", response.data);
          setUser(response.data);
        } catch (error) {
          console.error("Token validation failed:", error.response?.status, error.response?.data);
          localStorage.removeItem("ACCESS_TOKEN");
          setToken(null);
        } finally {
          setIsValidating(false);
        }
      } else {
        setIsValidating(false);
      }
    };

    initializeAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isValidating }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);