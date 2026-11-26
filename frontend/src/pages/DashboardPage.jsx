// DashboardPage.jsx - Shows summary stats and today's habits

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import { completionService } from '../services/completionService';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';

function DashboardPage() {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  // Load dashboard data when the page opens
  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    try {
      const data = await dashboardService.getDashboardStats();
      setStats(data.stats);
      setHabits(data.habits);
    } catch (err) {
      setActionError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }

  // Mark a habit as complete for today
  async function handleMarkComplete(habitId) {
    const today = new Date().toISOString().split('T')[0];
    setActionMessage('');
    setActionError('');
    try {
      await completionService.addCompletion(habitId, today);
      setActionMessage('Habit marked as complete! 🎉');
      loadDashboard(); // Refresh the data
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to mark habit as complete.');
    }
  }

  // Undo today's completion
  async function handleUndoComplete(habitId, completionId) {
    setActionMessage('');
    setActionError('');
    try {
      await completionService.deleteCompletion(habitId, completionId);
      setActionMessage('Completion undone.');
      loadDashboard();
    } catch (err) {
      setActionError('Failed to undo completion.');
    }
  }

  if (loading) return <Layout><LoadingSpinner /></Layout>;

  return (
    <Layout>
      <h4 className="mb-1">Dashboard</h4>
      <p className="text-muted small mb-4">
        Welcome back, {user?.first_name}! Here is your progress.
      </p>

      <Alert type="success" message={actionMessage} onClose={() => setActionMessage('')} />
      <Alert type="danger" message={actionError} onClose={() => setActionError('')} />

      {/* ── Summary Stat Cards ── */}
      {stats && (
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card stat-card text-center p-3">
              <div className="fs-2 fw-bold text-primary">{stats.totalActiveHabits}</div>
              <div className="text-muted small">Active Habits</div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card stat-card text-center p-3">
              <div className="fs-2 fw-bold text-success">{stats.weekCompletions}</div>
              <div className="text-muted small">Completions This Week</div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card stat-card text-center p-3">
              <div className="fs-2 fw-bold text-warning">{stats.completionRate}%</div>
              <div className="text-muted small">Overall Completion Rate</div>
            </div>
          </div>
        </div>
      )}

      {/* ── Today's Habits ── */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white d-flex justify-content-between align-items-center">
          <span className="fw-semibold">Today&apos;s Habits</span>
          <Link to="/habits/new" className="btn btn-sm btn-primary">+ Add Habit</Link>
        </div>
        <div className="card-body p-0">
          {habits.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <p className="mb-2">You have no active habits yet.</p>
              <Link to="/habits/new" className="btn btn-primary btn-sm">Create your first habit</Link>
            </div>
          ) : (
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Habit</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {habits.map((habit) => (
                  <tr key={habit.id}>
                    <td>
                      <div className="fw-semibold">{habit.name}</div>
                      {habit.description && (
                        <div className="text-muted small">{habit.description}</div>
                      )}
                    </td>
                    <td>
                      {habit.completed_today ? (
                        <span className="badge bg-success">✅ Done</span>
                      ) : (
                        <span className="badge bg-secondary">Pending</span>
                      )}
                    </td>
                    <td>
                      {habit.completed_today ? (
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => handleUndoComplete(habit.id, habit.today_completion_id)}
                        >
                          Undo
                        </button>
                      ) : (
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleMarkComplete(habit.id)}
                        >
                          Mark Done
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default DashboardPage;
