import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
});

export const fetchDocuments = () => api.get("/");

export const uploadDocument = (file) => {
  const form = new FormData();
  form.append("doc", file);
  return api.post("/upload_doc", form);
};

export const deleteDocument = (id) => api.delete(`buddyai/docs/${id}`);

export const summarizeDocument = (id, style) =>
  api.post(`buddyai/summary/${id}`, { style });

export const chatWithDocument = (id, message, history) =>
  api.post(`/buddyai/chat/${id}`, { message, history });

export const extractFromDocument = (id) => api.post(`/buddyai/extract/${id}`);
