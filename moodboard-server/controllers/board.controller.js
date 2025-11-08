const Board = require('../models/board.model');

// --- Create a new board ---
// @route   POST /api/boards
exports.createBoard = async (req, res) => {
  try {
    const { title } = req.body;
    const newBoard = new Board({
      title: title || 'Untitled Board',
      owner: req.user.id,
    });
    await newBoard.save();
    res.status(201).json(newBoard);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// --- Get all boards for the logged-in user ---
// @route   GET /api/boards
exports.getMyBoards = async (req, res) => {
  try {
    const boards = await Board.find({ owner: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(boards);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// --- Get a single board by its ID ---
// @route   GET /api/boards/:id
exports.getBoardById = async (req, res) => {
  
  // ----- VVVV  THIS IS THE DEBUGGING LINE  VVVV -----
  console.log(`\n[DEBUG] SERVER: Received request for Board ID: '${req.params.id}'`);
  // ---------------------------------------------------

  try {
    const board = await Board.findById(req.params.id);

    if (!board) {
      console.log('[DEBUG] SERVER: Board.findById returned null. Board not found.');
      return res.status(404).json({ msg: 'Board not found' });
    }

    if (board.owner.toString() !== req.user.id) {
      console.log('[DEBUG] SERVER: Board found, but user is NOT owner.');
      return res.status(401).json({ msg: 'Not authorized to view this board' });
    }

    console.log('[DEBUG] SERVER: Board found and user is authorized. Sending board.');
    res.status(200).json(board);

  } catch (err) {
    console.error('[DEBUG] SERVER: An error occurred in getBoardById:', err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Board not found' });
    }
    res.status(500).send('Server Error');
  }
};