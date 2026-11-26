// AuthContext.jsx - Provides authentication state to the entire application
// Any component can use this to check if the user is logged in

import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

// Create the context object
const AuthContext = createContext(null);

// AuthProvider wraps the whole app and provides auth state to all children
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // The logged-in user object
  const [loading, setLoading] = useState(true); // True while checking if user is logged in

  // When the app first loads, check if there is a saved token in localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      // Restore the user from localStorage so they stay logged in after refresh
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // Called after a successful login or registration
  function loginUser(token, userData) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  }

  // Called when the user clicks "Logout"
  function logoutUser() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  // These values and functions are available to all child components
  const value = {
    user,
    loading,
    loginUser,
    logoutUser,
    isLoggedIn: !!user, // true if user is not null
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook - makes it easy to use auth in any component
// Usage: const { user, isLoggedIn, logoutUser } = useAuth();
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
