import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const signupStyles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    padding: '20px',
  },
  card: {
    backgroundColor: 'var(--card-bg)',
    padding: '40px',
    borderRadius: '10px',
    boxShadow: '0 10px 20px rgba(0, 0, 0, 0.4)',
    width: '100%',
    maxWidth: '400px',
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: '20px',
    textAlign: 'left',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '600',
    color: 'var(--text-color)',
  },
  heading: {
    color: 'var(--primary-color)',
    marginBottom: '30px',
  },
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

function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [signupError, setSignupError] = useState(null);

  const { signup, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSignupError(null);

    if (password !== confirmPassword) {
      setSignupError("Passwords do not match.");
      return;
    }
    
    // Basic frontend check for backend constraint
    if (password.length < 6) {
        setSignupError("Password must be at least 6 characters.");
        return;
    }

    try {
      const result = await signup(email, password);
      
      if (result.success) {
        navigate('/'); // Go to dashboard on successful signup/login
      } else {
        setSignupError(result.message); // Display error message from backend
      }
    } catch (err) {
      console.error('Signup request failed', err);
      setSignupError('A network error occurred. Please try again.');
    }
  };

  return (
    <div style={signupStyles.container}>
      <div style={signupStyles.card}>
        <h2 style={signupStyles.heading}>Create New Account</h2>

        {signupError && <p style={signupStyles.errorText}>{signupError}</p>}
        
        <form onSubmit={handleSubmit}>
          
          <div style={signupStyles.inputGroup}>
            <label htmlFor="email" style={signupStyles.label}>Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div style={signupStyles.inputGroup}>
            <label htmlFor="password" style={signupStyles.label}>Password (min 6 chars)</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div style={signupStyles.inputGroup}>
            <label htmlFor="confirmPassword" style={signupStyles.label}>Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          
          <button type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Registering...' : 'Sign Up'}
          </button>
        </form>

        <p style={signupStyles.footerLink}>
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

export default SignupPage;