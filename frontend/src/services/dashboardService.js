// dashboardService.js - Functions that call the dashboard API endpoints

import api from './api';

// Get all dashboard statistics from the backend
// Returns: totalActiveHabits, weekCompletions, completionRate, and habits list
async function getDashboardStats() {
  const response = await api.get('/dashboard/stats');
  return response.data; // { stats: {...}, habits: [...] }
}

export const dashboardService = { getDashboardStats };
