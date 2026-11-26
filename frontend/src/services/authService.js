// authService.js - Functions that call the authentication API endpoints

import api from './api';

// Register a new user
// Sends first_name, last_name, email, password to the backend
async function register(userData) {
  const response = await api.post('/auth/register', userData);
  return response.data; // { message, token, user }
}

// Log in an existing user
// Sends email and password, receives a JWT token
async function login(credentials) {
  const response = await api.post('/auth/login', credentials);
  return response.data; // { message, token, user }
}

// Get the currently logged-in user's profile
async function getMe() {
  const response = await api.get('/auth/me');
  return response.data; // { user }
}

export const authService = { register, login, getMe };
