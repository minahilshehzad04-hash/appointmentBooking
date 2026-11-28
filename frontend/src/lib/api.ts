import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

console.log("API URL:", API_URL);

const api = axios.create({
  baseURL: API_URL,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export default api;