import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Appointments
export const getAvailableSlots = async (date: string) => {
  const response = await api.get(`/appointments/available/${date}`);
  return response.data;
};

export const bookAppointment = async (appointmentData: any) => {
  const response = await api.post('/appointments', appointmentData);
  return response.data;
};

export const getUserAppointments = async (userId: string) => {
  const response = await api.get(`/appointments/user/${userId}`);
  return response.data;
};

export const cancelAppointment = async (appointmentId: string, userId: string) => {
  const response = await api.put(`/appointments/${appointmentId}/cancel`, { userId });
  return response.data;
};

// Users
export const registerUser = async (userData: any) => {
  const response = await api.post('/users/register', userData);
  return response.data;
};

export const loginUser = async (credentials: any) => {
  const response = await api.post('/users/login', credentials);
  return response.data;
};

export const getUserProfile = async (userId: string) => {
  const response = await api.get(`/users/profile?userId=${userId}`);
  return response.data;
};

// Admin
export const getAllPatients = async () => {
  const response = await api.get('/admin/patients');
  return response.data;
};

export const getDailyAppointments = async (date: string) => {
  const response = await api.get(`/admin/appointments/${date}`);
  return response.data;
};

export const getPatientDetails = async (patientId: string) => {
  const response = await api.get(`/admin/patient/${patientId}`);
  return response.data;
};

export const updateAppointment = async (appointmentId: string, data: any) => {
  const response = await api.put(`/admin/appointment/${appointmentId}`, data);
  return response.data;
};

export const addPatientDentistNote = async (patientId: string, text: string) => {
  const response = await api.post(`/admin/patient/${patientId}/dentist-notes`, { text });
  return response.data;
};

export default api;
