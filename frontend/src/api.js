import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
});

export const generateRoadmap = (data) => api.post("/roadmap/generate", data);
export const getRoadmap = (profileId) => api.get(`/roadmap/${profileId}`);
export const completeItem = (itemId) => api.patch(`/roadmap/${itemId}/complete`);
export const getDailyFocus = (profileId) => api.post("/roadmap/daily-focus", { profile_id: profileId });
export const analyzeGaps = (profileId) => api.post("/roadmap/analyze-gaps", { profile_id: profileId });
export const logSession = (data) => api.post("/sessions/log", data);
export const getSessions = (profileId) => api.get(`/sessions/${profileId}`);
export const getProfile = (profileId) => api.get(`/profile/${profileId}`);
