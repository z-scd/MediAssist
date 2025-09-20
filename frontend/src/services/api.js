import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  verifyPhone: (data) => api.post("/auth/verify-phone", data),
  uploadProfilePhoto: (formData) =>
    api.post("/auth/upload-profile-photo", formData),
};

export const medicineAPI = {
  getAll: () => api.get("/medicines"),
  getById: (id) => api.get(`/medicines/${id}`),
  create: (data) => api.post("/medicines", data),
  update: (id, data) => api.put(`/medicines/${id}`, data),
  delete: (id) => api.delete(`/medicines/${id}`),
  uploadPhoto: (id, formData) => api.post(`/medicines/${id}/photo`, formData),
  logMedication: (id, data) => api.post(`/medicines/${id}/log`, data),
  getHistory: (id, params) => api.get(`/medicines/${id}/history`, { params }),
};

export const userAPI = {
  updateHealthProfile: (data) => api.put("/users/health-profile", data),
  updatePreferences: (data) => api.put("/users/preferences", data),
  getDashboard: () => api.get("/users/dashboard"),
  getEligibleCaretakers: () => api.get("/users/eligible-caretakers"),
  addCaretaker: (caretakerId) => api.post(`/users/add-caretaker/${caretakerId}`),
  getCaretakers: () => api.get("/users/caretakers"),
  removeCaretaker: (caretakerId) => api.delete(`/users/remove-caretaker/${caretakerId}`),
  getUserById: async (id) => {
    console.log(`Attempting to fetch user with ID: ${id}`);
    try {
      const response = await api.get(`/users/${id}`);
      console.log(`Successfully fetched user with ID: ${id}`, response.data);
      return response.data;
    } catch (error) {
      console.error(`Error fetching user with ID: ${id}:`, error);
      throw error;
    }
  },
};

export const caretakerAPI = {
  getPatients: () => api.get("/caretakers/patients"),
  getPatient: (id) => api.get(`/caretakers/patients/${id}`),
  getPatientSchedule: (id, params) =>
    api.get(`/caretakers/patients/${id}/schedule`, { params }),
  addNote: (id, data) => api.post(`/caretakers/patients/${id}/notes`, data),
  getNotes: (id, params) =>
    api.get(`/caretakers/patients/${id}/notes`, { params }),
  getMissedDoses: () => api.get("/caretakers/alerts/missed-doses"),
  getAdherence: (id, params) =>
    api.get(`/caretakers/patients/${id}/adherence`, { params }),
  sendReminder: (patientId, logId) =>
    api.post(`/caretakers/patients/${patientId}/send-reminder/${logId}`),
};

export const adminAPI = {
  getStats: () => api.get("/admin/stats"),
  getUsers: (params) => api.get("/admin/users", { params }),
  updateUserRole: (id, data) => api.put(`/admin/users/${id}/role`, data),
  deactivateUser: (id) => api.put(`/admin/users/${id}/deactivate`),
  getMedicines: (params) => api.get("/admin/medicines", { params }),
  moderateMedicine: (id, data) =>
    api.put(`/admin/medicines/${id}/moderate`, data),
  getLogs: (params) => api.get("/admin/logs", { params }),
  exportUsers: () => api.get("/admin/export/users"),
};

export default api;
