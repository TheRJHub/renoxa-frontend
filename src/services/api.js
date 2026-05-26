// src/services/api.js
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080/api',
});

// Auto attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('renoxa_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const register = (data) =>
  API.post('/auth/register', data);

export const login = (data) =>
  API.post('/auth/login', data);

export const logout = () =>
  API.post('/auth/logout');

export const getMe = () =>
  API.get('/auth/me');

// Chat APIs
export const getRooms = () =>
  API.get('/chat/rooms');

export const createRoom = (data) =>
  API.post('/chat/rooms', data);

export const startPrivateChat = (userId) =>
  API.post(`/chat/private/${userId}`);

export const getMessages = (roomId) =>
  API.get(`/chat/rooms/${roomId}/messages`);

export const searchUsers = (query) =>
  API.get(`/chat/users/search?q=${query}`);

export const getOnlineUsers = () =>
  API.get('/chat/users/online');

export const updateProfile = (data) =>
  API.put('/auth/me', data);

export default API;
