import { createContext, useContext, useState, useEffect, useRef } from "react";
import axiosClient from "../api/axiosClient.js";

const AuthContext = createContext({
  user: null,
  token: null,
  loadingUser: true,
  login: () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("ACCESS_TOKEN"));
  const [loadingUser, setLoadingUser] = useState(true);
  const hasInitializedRef = useRef(false);

  const login = async (email, password) => {
    try {
      const response = await axiosClient.post("/auth/login", { email, password });
      const { access_token, user } = response.data;
      
      setToken(access_token);
      setUser(user);
      localStorage.setItem("ACCESS_TOKEN", access_token);
      setLoadingUser(false);
      
      return { success: true, role: user.role };
    } catch (error) {
      console.error("Login Failed:", error);
      setLoadingUser(false);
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
      setLoadingUser(false);
  };

  useEffect(() => {
    const checkAuth = async () => {
      if (hasInitializedRef.current) return;
      hasInitializedRef.current = true;

      const storedToken = localStorage.getItem("ACCESS_TOKEN");
      
      if (storedToken) {
        setToken(storedToken);
        try {
          const { data } = await axiosClient.get('/auth/me');
          setUser(data);
        } catch (error) {
          console.error("Auth check failed:", error.response?.status, error.response?.data);
          if (error.response?.status === 401) {
            logout();
          }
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

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);