import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000", // align host with allowed CORS origin
  withCredentials: true, // enable if your backend uses cookies
});

export default API;
