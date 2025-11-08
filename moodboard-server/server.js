const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { createServer } = require('http'); // Import http server
const { Server } = require('socket.io');  // Import Socket.IO Server
const jwt = require('jsonwebtoken');       // Import JWT
const User = require('./models/user.model'); // Import User model
const cors = require('cors'); // Import CORS
const Board = require('./models/board.model'); // Import Board model

// Load environment variables from .env file
dotenv.config();

const app = express();
const httpServer = createServer(app); // Create HTTP server from express app
const io = new Server(httpServer, {     // Initialize Socket.IO on the http server
  cors: {
    origin: "http://localhost:5173", // Your React app's URL
    methods: ["GET", "POST"]
  },
  transports: ['websocket'] // Force WebSocket to prevent polling errors
});

const PORT = process.env.PORT || 5001;

// --- Middleware ---
// VVVV --- THIS IS THE CRITICAL FIX --- VVVV
// Increase the payload limit to handle large base64 images
app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ limit: '500mb', extended: true }));
// ^^^^ --- THIS IS THE CRITICAL FIX --- ^^^^
app.use(cors({ origin: 'http://localhost:5173' })); // Use CORS for Express

// --- Database Connection ---
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected successfully!');
  } catch (err) {
    console.error(`Error connecting to MongoDB: ${err.message}`);
    process.exit(1);
  }
};

// --- Define Routes ---
app.use('/api/auth', require('./routes/auth.routes.js'));
app.use('/api/boards', require('./routes/board.routes.js'));
app.use('/api/ai', require('./routes/ai.routes.js'));

// --- Simple Test Route ---
app.get('/', (req, res) => {
  res.send('Moodboard API is running!');
});

// --- Socket.IO Authentication Middleware ---
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error: No token provided.'));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return next(new Error('Authentication error: User not found.'));
    }
    socket.user = user;
    next();
  } catch (err) {
    console.error(err.message);
    return next(new Error('Authentication error: Invalid token.'));
  }
});

// --- Socket.IO Connection Logic ---
io.on('connection', (socket) => {
  console.log(`✅ User Connected: ${socket.user.email} (ID: ${socket.id})`);

  // When a user wants to "join" a board's room
  socket.on('join_board', (boardId) => {
    socket.join(boardId);
    console.log(`${socket.user.email} joined board ${boardId}`);
  });

  // Listen for new elements
  socket.on('add_element', async ({ boardId, type, content }) => {
    try {
      console.log(`[DEBUG] SERVER: Received 'add_element' event for board ${boardId}`);
      
      const newElement = { type, content };
      
      // Save the new element to the database
      const updatedBoard = await Board.findByIdAndUpdate(
        boardId,
        { $push: { elements: newElement } }, // Pushes the new element into the array
        { new: true } // Returns the updated document
      );
      
      console.log('[DEBUG] SERVER: Element saved to database.');

      // Get the newly created element (it's the last one in the array)
      const savedElement = updatedBoard.elements[updatedBoard.elements.length - 1];

      // Broadcast the new element to EVERYONE in the room (including sender)
      io.to(boardId).emit('new_element', savedElement);
      console.log('[DEBUG] SERVER: Broadcasted "new_element" to room.');
      
    } catch (err) {
      console.error('[DEBUG] SERVER: Error adding element:', err.message);
    }
  });

  // When a user disconnects
  socket.on('disconnect', () => {
    console.log(`❌ User Disconnected: ${socket.user.email} (ID: ${socket.id})`);
  });
});

// --- Start the Server ---
const startServer = async () => {
  await connectDB();
  // We listen on httpServer, NOT app
  httpServer.listen(PORT, () => {
    console.log(`🚀 Server (with Sockets) running on http://localhost:${PORT}`);
  });
};

startServer();