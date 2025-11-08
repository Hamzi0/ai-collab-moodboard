import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/api'; // Import our central API utility

// 1. Create the Context
const AuthContext = createContext();

// Base URL for API calls outside the main interceptor (like login/signup)
const API_BASE_URL = 'http://localhost:5001/api'; 

// 2. Create the "Provider" Component
export function AuthProvider({ children }) {
  // Check localStorage for token on initial load
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null); 
  const [loading, setLoading] = useState(true); 

  // --- Effect to handle login persistence and initial load ---
  useEffect(() => {
    // This runs once when the app starts
    const checkLoginStatus = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        // In a production app, we would verify the token on the server here.
        // For our MERN app, we just set the token and rely on protected routes.
        setToken(storedToken);
        // We can optionally decode the token to get basic user info for display purposes
        // setUser(decodeJwt(storedToken)); 
      }
      setLoading(false); // Finished checking initial status
    };

    checkLoginStatus();
  }, []);

  // --- Login Function ---
  const login = async (email, password) => {
    setLoading(true);
    try {
      // Note: We use the full path here because the interceptor is not active yet
      const res = await api.post(`${API_BASE_URL}/auth/login`, {
        email,
        password,
      });

      // On successful login, save the data
      setUser(res.data.user);
      setToken(res.data.token);
      localStorage.setItem('token', res.data.token);
      
      setLoading(false);
      return true; 

    } catch (err) {
      console.error('Login failed', err.response?.data || err.message);
      setLoading(false);
      return false; // Signal failure
    }
  };

  // --- Signup Function ---
  const signup = async (email, password) => {
    setLoading(true);
    try {
      // Note: Use the full path for signup as well
      const res = await api.post(`${API_BASE_URL}/auth/signup`, {
        email,
        password,
      });

      // On successful signup, save the data and log the user in immediately
      setUser(res.data.user);
      setToken(res.data.token);
      localStorage.setItem('token', res.data.token);
      
      setLoading(false);
      return { success: true }; 

    } catch (err) {
      setLoading(false);
      const msg = err.response?.data?.msg || 'An unknown error occurred during signup.';
      return { success: false, message: msg };
    }
  };


  // --- Logout Function ---
  const logout = () => {
    // Clear state and localStorage
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    // Force redirect to login page
    window.location.href = '/login'; 
  };

  // The "value" is what all child components will receive
  const value = {
    user,
    token,
    loading,
    login,
    logout,
    signup,
    isAuthenticated: !!token, // True if 'token' exists
  };

  // Show a loading state while we check for the token
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '1.5rem', color: 'var(--primary-color)' }}>
        Loading Application...
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// 3. Create a custom "hook" to use the context easily
export const useAuth = () => {
  return useContext(AuthContext);
};