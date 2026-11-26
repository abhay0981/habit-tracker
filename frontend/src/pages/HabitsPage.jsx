// HabitsPage.jsx - Lists all active habits with options to edit, archive, delete

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { habitService } from '../services/habitService';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';

function HabitsPage() {
  const navigate = useNavigate();
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadHabits();
  }, []);

  async function loadHabits() {
    setLoading(true);
    try {
      const data = await habitService.getHabits();
      setHabits(data.habits);
    } catch (err) {
      setError('Failed to load habits.');
    } finally {
      setLoading(false);
    }
  }

  async function handleArchive(id, name) {
    if (!window.confirm(`Archive "${name}"? You can restore it later.`)) return;
    try {
      await habitService.archiveHabit(id);
      setMessage(`"${name}" has been archived.`);
      loadHabits();
    } catch (err) {
      setError('Failed to archive habit.');
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Permanently delete "${name}"? This cannot be undone.`)) return;
    try {
      await habitService.deleteHabit(id);
      setMessage(`"${name}" has been deleted.`);
      loadHabits();
    } catch (err) {
      setError('Failed to delete habit.');
    }
  }

  if (loading) return <Layout><LoadingSpinner /></Layout>;

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">My Habits</h4>
        <Link to="/habits/new" className="btn btn-primary btn-sm">+ Add Habit</Link>
      </div>

      <Alert type="success" message={message} onClose={() => setMessage('')} />
      <Alert type="danger" message={error} onClose={() => setError('')} />

      {habits.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5 text-muted">
            <p className="mb-2">No active habits found.</p>
            <Link to="/habits/new" className="btn btn-primary btn-sm">Create your first habit</Link>
          </div>
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Habit Name</th>
                <th>Description</th>
                <th>Start Date</th>
                <th>Frequency</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {habits.map((habit) => (
                <tr key={habit.id}>
                  <td className="fw-semibold">{habit.name}</td>
                  <td className="text-muted small">{habit.description || '—'}</td>
                  <td className="small">{new Date(habit.start_date).toLocaleDateString()}</td>
                  <td>
                    <span className="badge bg-light text-dark border">{habit.frequency}</span>
                  </td>
                  <td>
                    <Link
                      to={`/habits/${habit.id}/history`}
                      className="btn btn-sm btn-outline-secondary me-1"
                      title="View history"
                    >
                      📅
                    </Link>
                    <Link
                      to={`/habits/${habit.id}/edit`}
                      className="btn btn-sm btn-outline-primary me-1"
                    >
                      Edit
                    </Link>
                    <button
                      className="btn btn-sm btn-outline-warning me-1"
                      onClick={() => handleArchive(habit.id, habit.name)}
                    >
                      Archive
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(habit.id, habit.name)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}

export default HabitsPage;
