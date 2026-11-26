// HabitHistoryPage.jsx - Shows a monthly calendar of completions for one habit
// Users can mark/unmark days and navigate between months

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { habitService } from '../services/habitService';
import { completionService } from '../services/completionService';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';

function HabitHistoryPage() {
  const { id } = useParams();

  const [habit, setHabit] = useState(null);
  const [completions, setCompletions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Current calendar view month (defaults to current month)
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1); // 1-12

  useEffect(() => {
    loadData();
  }, [id, viewYear, viewMonth]);

  async function loadData() {
    setLoading(true);
    try {
      const [habitData, completionData] = await Promise.all([
        habitService.getHabitById(id),
        completionService.getCompletions(id, viewYear, viewMonth),
      ]);
      setHabit(habitData.habit);
      setCompletions(completionData.completions);
    } catch (err) {
      setError('Failed to load habit history.');
    } finally {
      setLoading(false);
    }
  }

  // Build a Set of completed date strings for fast lookup
  // e.g. { "2024-11-01", "2024-11-05", ... }
  const completedDates = new Set(
    completions.map((c) => c.completed_date.split('T')[0])
  );

  // Build a map from date string to completion id (for undo)
  const completionIdByDate = {};
  completions.forEach((c) => {
    completionIdByDate[c.completed_date.split('T')[0]] = c.id;
  });

  // Toggle a day: mark complete if not completed, undo if already completed
  async function handleDayClick(dateString) {
    setMessage('');
    setError('');
    const today = new Date().toISOString().split('T')[0];

    if (completedDates.has(dateString)) {
      // Undo the completion
      const cId = completionIdByDate[dateString];
      try {
        await completionService.deleteCompletion(id, cId);
        setMessage(`Completion for ${dateString} removed.`);
        loadData();
      } catch (err) {
        setError('Failed to remove completion.');
      }
    } else {
      // Mark as complete
      try {
        await completionService.addCompletion(id, dateString);
        setMessage(`Marked ${dateString} as complete! ✅`);
        loadData();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to mark as complete.');
      }
    }
  }

  // Navigate to previous month
  function goToPreviousMonth() {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  }

  // Navigate to next month (but don't go beyond current month)
  function goToNextMonth() {
    const isCurrentMonth = viewYear === now.getFullYear() && viewMonth === now.getMonth() + 1;
    if (isCurrentMonth) return;

    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  }

  // Build the calendar grid for the current view month
  function buildCalendarDays() {
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate(); // e.g. 30 for November
    const firstDayOfMonth = new Date(viewYear, viewMonth - 1, 1).getDay(); // 0=Sun, 1=Mon...

    const days = [];

    // Empty cells before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }

    // The actual days
    for (let d = 1; d <= daysInMonth; d++) {
      days.push(d);
    }

    return days;
  }

  const monthName = new Date(viewYear, viewMonth - 1, 1)
    .toLocaleString('default', { month: 'long' });

  const today = new Date().toISOString().split('T')[0];
  const isCurrentMonth = viewYear === now.getFullYear() && viewMonth === now.getMonth() + 1;

  if (loading) return <Layout><LoadingSpinner /></Layout>;

  return (
    <Layout>
      <div className="d-flex align-items-center gap-2 mb-1">
        <Link to="/habits" className="btn btn-sm btn-outline-secondary">← Back</Link>
        <h4 className="mb-0">{habit?.name} — History</h4>
      </div>
      <p className="text-muted small mb-4">Click a day to mark or unmark it as completed.</p>

      <Alert type="success" message={message} onClose={() => setMessage('')} />
      <Alert type="danger" message={error} onClose={() => setError('')} />

      <div className="card border-0 shadow-sm" style={{ maxWidth: '480px' }}>
        <div className="card-body">
          {/* Month navigation */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <button className="btn btn-sm btn-outline-secondary" onClick={goToPreviousMonth}>
              ‹ Prev
            </button>
            <strong>{monthName} {viewYear}</strong>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={goToNextMonth}
              disabled={isCurrentMonth}
            >
              Next ›
            </button>
          </div>

          {/* Day-of-week headers */}
          <div className="d-flex mb-1">
            {['Su','Mo','Tu','We','Th','Fr','Sa'].map((d) => (
              <div key={d} style={{ width: '14.28%', textAlign: 'center' }}>
                <small className="text-muted">{d}</small>
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="d-flex flex-wrap">
            {buildCalendarDays().map((day, index) => {
              if (!day) {
                // Empty cell
                return <div key={`empty-${index}`} style={{ width: '14.28%' }} className="p-1" />;
              }

              // Build the full date string YYYY-MM-DD
              const month = String(viewMonth).padStart(2, '0');
              const dayStr = String(day).padStart(2, '0');
              const dateString = `${viewYear}-${month}-${dayStr}`;

              const isCompleted = completedDates.has(dateString);
              const isToday = dateString === today;
              const isFuture = dateString > today;

              return (
                <div
                  key={day}
                  style={{ width: '14.28%' }}
                  className="p-1 text-center"
                >
                  <div
                    className={`calendar-day
                      ${isCompleted ? 'completed' : ''}
                      ${isToday ? 'today' : ''}
                    `}
                    style={{ cursor: isFuture ? 'not-allowed' : 'pointer', opacity: isFuture ? 0.4 : 1 }}
                    onClick={() => !isFuture && handleDayClick(dateString)}
                    title={isFuture ? 'Cannot mark future dates' : dateString}
                  >
                    {day}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="d-flex gap-3 mt-3 small text-muted justify-content-center">
            <span><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: '50%', background: '#5b4fcf' }} /> Completed</span>
            <span><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: '50%', border: '2px solid #5b4fcf' }} /> Today</span>
          </div>

          {/* Summary */}
          <div className="text-center mt-3 small text-muted">
            {completions.length} completion{completions.length !== 1 ? 's' : ''} in {monthName}
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default HabitHistoryPage;
