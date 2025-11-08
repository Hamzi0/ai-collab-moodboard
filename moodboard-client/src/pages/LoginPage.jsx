import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const loginStyles = {
  // Center the form container on the page
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    padding: '20px',
  },
  // Style for the login card itself
  card: {
    backgroundColor: 'var(--card-bg)',
    padding: '40px',
    borderRadius: '10px',
    boxShadow: '0 10px 20px rgba(0, 0, 0, 0.4)',
    width: '100%',
    maxWidth: '400px',
    textAlign: 'center',
  },
  // Style for the form fields wrapper
  inputGroup: {
    marginBottom: '20px',
    textAlign: 'left',
  },
  // Style for the label
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '600',
    color: 'var(--text-color)',
  },
  // Style for the main heading
  heading: {
    color: 'var(--primary-color)',
    marginBottom: '30px',
  },
  // Link for registration (can be used for signup later)
  footerLink: {
    marginTop: '20px',
    fontSize: '0.9rem',
    color: 'var(--border-color)',
  },
  errorText: {
    color: 'var(--accent-color)',
    marginBottom: '15px',
    fontWeight: 'bold',
  }
};

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(null); // State for displaying login error

  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError(null); // Clear previous errors

    try {
      const success = await login(email, password);
      
      if (success) {
        navigate('/');
      } else {
        // This is called if the backend returned a 400 status (Invalid credentials)
        setLoginError('Invalid email or password. Please try again.');
      }
    } catch (err) {
      console.error('Login request failed', err);
      setLoginError('Connection error. Please check your server.');
    }
  };

  return (
    <div style={loginStyles.container}>
      <div style={loginStyles.card}>
        <h2 style={loginStyles.heading}>AI Moodboard Login</h2>

        {loginError && <p style={loginStyles.errorText}>{loginError}</p>}
        
        <form onSubmit={handleSubmit}>
          <div style={loginStyles.inputGroup}>
            <label htmlFor="email" style={loginStyles.label}>Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div style={loginStyles.inputGroup}>
            <label htmlFor="password" style={loginStyles.label}>Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Authenticating...' : 'Login'}
          </button>
        </form>

        <p style={loginStyles.footerLink}>
          Need an account? <Link to="/signup">Sign up here</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;