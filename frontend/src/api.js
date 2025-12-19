import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // This reads from your .env file
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
