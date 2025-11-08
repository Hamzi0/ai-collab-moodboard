const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware'); // Our gatekeeper
const { generateImage } = require('../controllers/ai.controller');

// @route   POST /api/ai/generate
// @desc    Generate an image from a prompt
router.post('/generate', auth, generateImage);

module.exports = router;