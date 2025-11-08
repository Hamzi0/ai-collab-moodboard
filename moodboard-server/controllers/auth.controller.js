const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// --- Helper Function: Create JWT ---
// This creates a token after a successful signup or login
const createToken = (userId) => {
  return jwt.sign(
    { id: userId }, // The data we "sign" into the token
    process.env.JWT_SECRET, // Our secret key from .env
    { expiresIn: '1d' } // Token expires in 1 day
  );
};

// --- SIGNUP Controller ---
// @route   POST /api/auth/signup
exports.signup = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validation (basic)
    if (!email || !password) {
      return res.status(400).json({ msg: 'Please enter all fields' });
    }
    if (password.length < 6) {
      return res.status(400).json({ msg: 'Password must be at least 6 characters' });
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: 'User with this email already exists' });
    }

    // 3. Hash the password (NEVER store plain text)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Create new user in database
    const newUser = new User({
      email,
      password: hashedPassword,
    });
    await newUser.save();

    // 5. Create token and send response
    const token = createToken(newUser._id);

    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        email: newUser.email,
      },
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// --- LOGIN Controller ---
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validation
    if (!email || !password) {
      return res.status(400).json({ msg: 'Please enter all fields' });
    }

    // 2. Find user
    const user = await User.findOne({ email });
    if (!user) {
      // Use a generic message for security
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    // 3. Compare hashed passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    // 4. Create token and send response
    const token = createToken(user._id);

    res.status(200).json({
      token,
      user: {
        id: user._id,
        email: user.email,
      },
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};