import axios from "axios";
const base = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL}/api`
  : "/api";
const api = axios.create({ baseURL: base });
api.interceptors.request.use(cfg => {
  const t = localStorage.getItem("arena_token");
  if (t) cfg.headers["x-admin-token"] = t;
  return cfg;
});
export default api;
