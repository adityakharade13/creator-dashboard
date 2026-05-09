import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

export const ClientsAPI = {
  list: () => api.get("/clients").then((r) => r.data),
  create: (data) => api.post("/clients", data).then((r) => r.data),
  update: (id, data) => api.put(`/clients/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/clients/${id}`).then((r) => r.data),
};

export const ContentAPI = {
  list: () => api.get("/content").then((r) => r.data),
  create: (data) => api.post("/content", data).then((r) => r.data),
  update: (id, data) => api.put(`/content/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/content/${id}`).then((r) => r.data),
};

export const RevisionsAPI = {
  list: () => api.get("/revisions").then((r) => r.data),
  create: (data) => api.post("/revisions", data).then((r) => r.data),
  update: (id, data) => api.put(`/revisions/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/revisions/${id}`).then((r) => r.data),
};

export const AnalyticsAPI = {
  overview: () => api.get("/analytics/overview").then((r) => r.data),
};

export const SeedAPI = {
  seed: () => api.post("/seed").then((r) => r.data),
};
