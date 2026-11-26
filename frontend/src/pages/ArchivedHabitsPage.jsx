// ArchivedHabitsPage.jsx - Shows all archived habits with option to restore or delete

import { useState, useEffect } from 'react';
import { habitService } from '../services/habitService';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';

function ArchivedHabitsPage() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadArchived();
  }, []);

  async function loadArchived() {
    setLoading(true);
    try {
      const data = await habitService.getArchivedHabits();
      setHabits(data.habits);
    } catch (err) {
      setError('Failed to load archived habits.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRestore(id, name) {
    try {
      await habitService.restoreHabit(id);
      setMessage(`"${name}" has been restored to active habits.`);
      loadArchived();
    } catch (err) {
      setError('Failed to restore habit.');
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Permanently delete "${name}" and all its history? This cannot be undone.`)) return;
    try {
      await habitService.deleteHabit(id);
      setMessage(`"${name}" has been permanently deleted.`);
      loadArchived();
    } catch (err) {
      setError('Failed to delete habit.');
    }
  }

  if (loading) return <Layout><LoadingSpinner /></Layout>;

  return (
    <Layout>
      <h4 className="mb-1">Archived Habits</h4>
      <p className="text-muted small mb-4">
        Archived habits retain their history. You can restore or permanently delete them.
      </p>

      <Alert type="success" message={message} onClose={() => setMessage('')} />
      <Alert type="danger" message={error} onClose={() => setError('')} />

      {habits.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5 text-muted">
            No archived habits found.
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
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {habits.map((habit) => (
                <tr key={habit.id}>
                  <td className="fw-semibold text-muted">{habit.name}</td>
                  <td className="text-muted small">{habit.description || '—'}</td>
                  <td className="small">{new Date(habit.start_date).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-success me-1"
                      onClick={() => handleRestore(habit.id, habit.name)}
                    >
                      Restore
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

export default ArchivedHabitsPage;
