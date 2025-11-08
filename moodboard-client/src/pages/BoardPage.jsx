import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/api';
import { useSocket } from '../hooks/useSocket';

const boardPageStyles = {
  header: { 
    padding: '20px', 
    borderBottom: '1px solid var(--border-color)', 
    marginBottom: '20px' 
  },
  nav: { 
    padding: '10px 20px', 
    backgroundColor: 'var(--card-bg)', 
    borderBottom: '1px solid var(--border-color)' 
  },
  form: { 
    display: 'flex', 
    gap: '10px', 
    marginBottom: '40px' 
  },
  linkItem: {
    padding: '15px',
    border: '1px solid var(--primary-color)',
    borderRadius: '6px',
    marginBottom: '10px',
    backgroundColor: 'rgba(86, 204, 242, 0.1)', // Light tint of primary color
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
    display: 'flex',
    alignItems: 'center',
    wordBreak: 'break-word', // Ensure long URLs wrap
  },
  linkAnchor: {
    color: 'var(--primary-color)',
    fontWeight: 'bold',
  }
};


function BoardPage() {
  const { id: boardId } = useParams();
  const socket = useSocket(boardId); 

  const [board, setBoard] = useState(null);
  const [elements, setElements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // --- 1. Fetch Board Data ---
  useEffect(() => {
    const fetchBoard = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/boards/${boardId}`);
        setBoard(res.data);
        setElements(res.data.elements); 
      } catch (err) {
        console.error('Failed to fetch board', err);
        setError('Failed to load board. Does it exist?');
      } finally {
        setLoading(false);
      }
    };
    fetchBoard();
  }, [boardId]);

  // --- 2. Set up Socket Listeners ---
  useEffect(() => {
    if (!socket) return; 

    socket.on('new_element', (newElement) => {
      setElements((prevElements) => [...prevElements, newElement]);
    });

    return () => {
      socket.off('new_element');
    };
  }, [socket]);

  // --- 3. Handle AI Image Generation ---
  const handleGenerateImage = async (e) => {
    e.preventDefault();
    if (!prompt || isGenerating || !socket) return;

    setIsGenerating(true);
    try {
      const res = await api.post('/ai/generate', { prompt });
      
      if (socket.connected) {
        socket.emit('add_element', {
          boardId: boardId,
          type: 'image',
          content: res.data.url,
        });
      } else {
        console.error('Socket is DISCONNECTED. Cannot emit.');
      }
    } catch (err) {
      console.error('Failed to generate image', err);
    } finally {
      setIsGenerating(false);
      setPrompt('');
    }
  };

  // --- 4. Render the page ---
  if (loading) return <div className="container">Loading board...</div>;
  if (error) return <div className="container"><p style={{ color: 'var(--accent-color)' }}>{error}</p><Link to="/">Go Back to Dashboard</Link></div>;
  if (!board) return <div className="container">Board not found.</div>;

  return (
    <div className="container">
      <nav style={boardPageStyles.nav}>
        <Link to="/">&larr; Back to Dashboard</Link>
      </nav>
      
      <header style={boardPageStyles.header}>
        <h1 style={{color: 'var(--primary-color)'}}>{board.title}</h1>
        <p style={{ color: 'var(--border-color)', fontSize: '0.9rem' }}>
          Socket Status: {socket ? (socket.connected ? 'Connected' : 'Connecting...') : 'Disconnected'}
        </p>
      </header>
      
      <div className="canvas-container">
        {/* AI Generation Form */}
        <form onSubmit={handleGenerateImage} style={boardPageStyles.form}>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter an AI prompt (e.g., 'a red cat in a helmet')"
            disabled={isGenerating}
            style={{ width: 'auto', flexGrow: 1, marginBottom: 0 }}
          />
          <button type="submit" disabled={isGenerating} style={{ flexShrink: 0 }}>
            {isGenerating ? 'Generating...' : 'Generate Image'}
          </button>
        </form>

        {/* Render the Elements (as Links) */}
        <div className="elements-list">
          <h3 style={{ color: 'var(--text-color)' }}>Generated Elements ({elements.length})</h3>
          {elements.length === 0 ? (
            <p style={{ color: 'var(--border-color)' }}>This board is empty. Generate an image!</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {elements.map((el) => (
                <li key={el._id} style={boardPageStyles.linkItem}>
                  <a 
                    href={el.content} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={boardPageStyles.linkAnchor}
                  >
                    {el.content}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default BoardPage;