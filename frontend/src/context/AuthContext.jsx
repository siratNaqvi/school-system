import { createContext, useContext, useState, useEffect } from "react";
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
    if (token) {
        axiosClient.get('/auth/me')
            .then(({ data }) => setUser(data))
            .catch(() => logout());
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);