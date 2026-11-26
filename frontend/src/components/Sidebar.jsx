// Sidebar.jsx - The left navigation sidebar shown on all protected pages

import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Sidebar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logoutUser();
    navigate('/login');
  }

  return (
    <div className="sidebar d-flex flex-column">
      {/* App brand/logo */}
      <div className="brand">📋 Habit Tracker</div>

      {/* Navigation links */}
      <nav className="flex-grow-1">
        <ul className="nav flex-column">
          <li className="nav-item">
            <NavLink to="/dashboard" className="nav-link">
              🏠 Dashboard
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/habits" className="nav-link">
              ✅ My Habits
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/habits/new" className="nav-link">
              ➕ Add Habit
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/archived" className="nav-link">
              🗄️ Archived
            </NavLink>
          </li>
        </ul>
      </nav>

      {/* User info and logout at the bottom */}
      <div className="p-3 border-top">
        <div className="text-muted small mb-2">
          {user ? `${user.first_name} ${user.last_name}` : ''}
        </div>
        <button
          className="btn btn-outline-secondary btn-sm w-100"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
