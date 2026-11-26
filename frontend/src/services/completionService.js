// completionService.js - Functions that call the habit completion API endpoints

import api from './api';

// Get all completions for a habit, optionally filtered by month
// year and month are optional (e.g. year=2024, month=11)
async function getCompletions(habitId, year, month) {
  let url = `/habits/${habitId}/completions`;
  if (year && month) {
    url += `?year=${year}&month=${month}`;
  }
  const response = await api.get(url);
  return response.data; // { completions: [...] }
}

// Mark a habit as complete for a specific date
// completedDate = 'YYYY-MM-DD' string
async function addCompletion(habitId, completedDate) {
  const response = await api.post(`/habits/${habitId}/completions`, {
    completed_date: completedDate,
  });
  return response.data;
}

// Remove (undo) a completion record
async function deleteCompletion(habitId, completionId) {
  const response = await api.delete(`/habits/${habitId}/completions/${completionId}`);
  return response.data;
}

export const completionService = { getCompletions, addCompletion, deleteCompletion };
