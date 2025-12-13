import { createContext, useContext, useState, useEffect } from "react";
import axiosClient from "../api/axiosClient.js";

const AuthContext = createContext({
  user: null,
  token: null,
  loadingUser: true,
  login: (email, password) => {},
  logout: () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("ACCESS_TOKEN"));
  const [loadingUser, setLoadingUser] = useState(true);

  const login = async (email, password) => {
    try {
      const response = await axiosClient.post("/auth/login", { email, password });
      const { access_token, user } = response.data;
      
      setToken(access_token);
      setUser(user);
      localStorage.setItem("ACCESS_TOKEN", access_token);
      
      return { success: true, role: user.role };
    } catch (error) {
      console.error("Login Failed:", error);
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
  };

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem("ACCESS_TOKEN");
      
      if (storedToken) {
        setToken(storedToken);
        try {
          const { data } = await axiosClient.post('/auth/me');
          setUser(data);
        } catch (error) {
          console.error("Auth check failed:", error);
          logout();
        }
      }
      setLoadingUser(false);
    };

    checkAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loadingUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);