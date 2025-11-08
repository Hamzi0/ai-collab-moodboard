import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/api';

const dashboardStyles = {
  header: { 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: '30px', 
    borderBottom: '1px solid var(--border-color)', 
    paddingBottom: '15px' 
  },
  form: { 
    display: 'flex', 
    gap: '10px', 
    marginBottom: '40px' 
  },
  input: { 
    flexGrow: 1, 
    marginBottom: 0
  },
  boardGrid: { 
    display: 'grid', 
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
    gap: '25px'
  },
  boardCard: {
    backgroundColor: 'var(--card-bg)',
    border: '1px solid var(--border-color)',
    borderRadius: '10px',
    padding: '25px',
    boxShadow: '0 8px 16px rgba(0, 0, 0, 0.4)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
    color: 'var(--text-color)'
  }
};

function DashboardPage() {
  const { logout } = useAuth();
  const [boards, setBoards] = useState([]);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // --- 1. Fetch Boards on Page Load ---
  useEffect(() => {
    const fetchBoards = async () => {
      try {
        setLoading(true);
        const res = await api.get('/boards');
        setBoards(res.data);
      } catch (err) {
        if (err.response?.status === 401) {
          setError('Your session has expired.');
          setTimeout(logout, 2000);
        } else {
          setError('Failed to load boards.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchBoards();
  }, [logout]);

  // --- 2. Create New Board Function ---
  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardTitle) return;

    try {
      const res = await api.post('/boards', { title: newBoardTitle });
      setBoards([res.data, ...boards]);
      setNewBoardTitle('');
    } catch (err) {
      setError('Failed to create board.');
    }
  };

  if (loading) return <div className="container">Loading your boards...</div>;

  return (
    <div className="container">
      <header style={dashboardStyles.header}>
        <h2>Your Moodboards</h2>
        <button onClick={logout}>Logout</button>
      </header>

      {error && <p style={{ color: 'var(--accent-color)', marginBottom: '20px' }}>{error}</p>}

      {/* Form to create a new board */}
      <form onSubmit={handleCreateBoard} style={dashboardStyles.form}>
        <input
          type="text"
          value={newBoardTitle}
          onChange={(e) => setNewBoardTitle(e.target.value)}
          placeholder="Enter a title for your new board"
          style={dashboardStyles.input}
        />
        <button type="submit" style={{ flexShrink: 0 }}>Create Board</button>
      </form>

      {/* List of existing boards */}
      <div style={dashboardStyles.boardGrid}>
        {boards.length === 0 ? (
          <p>You have no boards. Create one above!</p>
        ) : (
          boards.map((board) => (
            <Link to={`/board/${board._id}`} key={board._id} style={{ textDecoration: 'none' }}>
              <div 
                style={dashboardStyles.boardCard}
                onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <h3 style={{ fontSize: '1.4rem', color: 'var(--primary-color)' }}>{board.title}</h3>
                <p style={{ margin: '5px 0 0', color: 'var(--border-color)', fontSize: '0.9rem' }}>
                  Created: {new Date(board.createdAt).toLocaleDateString()}
                </p>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

export default DashboardPage;