const express = require('express');
const router = express.Router();
const { signup, login } = require('../controllers/auth.controller');

// @route   POST /api/auth/signup
// @desc    Register a new user
router.post('/signup', signup);

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
router.post('/login', login);

module.exports = router;