// AddHabitPage.jsx - Form to create a new habit

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { habitService } from '../services/habitService';
import Layout from '../components/Layout';
import Alert from '../components/Alert';

function AddHabitPage() {
  const navigate = useNavigate();

  // Form fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split('T')[0] // Default to today
  );
  const [frequency] = useState('daily'); // Only daily for now

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Habit name is required.');
      return;
    }

    if (!startDate) {
      setError('Start date is required.');
      return;
    }

    setLoading(true);

    try {
      await habitService.createHabit({
        name: name.trim(),
        description: description.trim(),
        start_date: startDate,
        frequency,
      });

      // Go back to My Habits page after successful creation
      navigate('/habits');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create habit.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="mb-4">
        <h4 className="mb-0">Add New Habit</h4>
        <p className="text-muted small">Set up a new habit to track daily.</p>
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
                placeholder="e.g. Morning Run, Read 30 mins..."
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
                placeholder="Describe your habit..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Start Date <span className="text-danger">*</span></label>
              <input
                type="date"
                className="form-control"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Frequency</label>
              <input
                type="text"
                className="form-control"
                value="Daily"
                disabled
              />
              {/* <div className="form-text">Only daily frequency is supported in this version.</div> */}
            </div>

            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" />
                    Saving...
                  </>
                ) : (
                  'Save Habit'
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

export default AddHabitPage;
