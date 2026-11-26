// EditHabitPage.jsx - Form to edit an existing habit
// Loads current habit data, lets the user change fields, and saves

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { habitService } from '../services/habitService';
import Layout from '../components/Layout';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';

function EditHabitPage() {
  const navigate = useNavigate();
  const { id } = useParams(); // Get the habit ID from the URL

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Load the existing habit data when the page opens
  useEffect(() => {
    async function loadHabit() {
      try {
        const data = await habitService.getHabitById(id);
        const habit = data.habit;
        setName(habit.name);
        setDescription(habit.description || '');
        // Format the date for the input (YYYY-MM-DD)
        setStartDate(habit.start_date.split('T')[0]);
      } catch (err) {
        setError('Failed to load habit details.');
      } finally {
        setLoading(false);
      }
    }
    loadHabit();
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Habit name is required.');
      return;
    }

    setSaving(true);

    try {
      // Update the habit - this does NOT delete completion history
      await habitService.updateHabit(id, {
        name: name.trim(),
        description: description.trim(),
        start_date: startDate,
        frequency: 'daily',
      });

      navigate('/habits');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update habit.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Layout><LoadingSpinner /></Layout>;

  return (
    <Layout>
      <div className="mb-4">
        <h4 className="mb-0">Edit Habit</h4>
        <p className="text-muted small">Update your habit details. Completion history will not be affected.</p>
      </div>

      <div className="card border-0 shadow-sm" style={{ maxWidth: '540px' }}>
        <div className="card-body p-4">
          <Alert type="danger" message={error} onClose={() => setError('')} />

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Habit Name <span className="text-danger">*</span></label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description <span className="text-muted">(optional)</span></label>
              <textarea
                className="form-control"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Start Date <span className="text-danger">*</span></label>
              <input
                type="date"
                className="form-control"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => navigate('/habits')}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default EditHabitPage;
