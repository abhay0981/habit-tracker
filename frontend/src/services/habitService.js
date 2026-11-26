// habitService.js - Functions that call the habit management API endpoints

import api from './api';

// Get all active habits for the logged-in user
async function getHabits() {
  const response = await api.get('/habits');
  return response.data; // { habits: [...] }
}

// Get all archived habits
async function getArchivedHabits() {
  const response = await api.get('/habits/archived');
  return response.data;
}

// Get a single habit by its ID
async function getHabitById(id) {
  const response = await api.get(`/habits/${id}`);
  return response.data; // { habit: {...} }
}

// Create a new habit
// habitData = { name, description, start_date, frequency }
async function createHabit(habitData) {
  const response = await api.post('/habits', habitData);
  return response.data; // { message, habit: {...} }
}

// Update an existing habit by ID
async function updateHabit(id, habitData) {
  const response = await api.put(`/habits/${id}`, habitData);
  return response.data;
}

// Delete a habit permanently
async function deleteHabit(id) {
  const response = await api.delete(`/habits/${id}`);
  return response.data;
}

// Archive a habit (keeps history)
async function archiveHabit(id) {
  const response = await api.patch(`/habits/${id}/archive`);
  return response.data;
}

// Restore an archived habit back to active
async function restoreHabit(id) {
  const response = await api.patch(`/habits/${id}/restore`);
  return response.data;
}

export const habitService = {
  getHabits,
  getArchivedHabits,
  getHabitById,
  createHabit,
  updateHabit,
  deleteHabit,
  archiveHabit,
  restoreHabit,
};
