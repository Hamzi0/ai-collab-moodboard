const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware'); // Our gatekeeper
const {
  createBoard,
  getMyBoards,
  getBoardById,
} = require('../controllers/board.controller');

// --- Protected Routes ---

// @route   POST /api/boards (Create a new board)
// @route   GET  /api/boards (Get all my boards)
router.route('/')
  .post(auth, createBoard)
  .get(auth, getMyBoards);

// @route   GET /api/boards/:id (Get one specific board)
// THIS IS THE ROUTE THAT WASN'T WORKING
router.route('/:id')
  .get(auth, getBoardById);

module.exports = router;