const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

// This 'auth' function is our "gatekeeper"
const auth = async (req, res, next) => {
  let token;

  // Check if the 'Authorization' header exists and starts with "Bearer"
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 1. Get token from header (e.g., "Bearer <token>" -> "<token>")
      token = req.headers.authorization.split(' ')[1];

      // 2. Verify the token is valid
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 3. Find the user from the token's ID and attach it to the request.
      // We use .select('-password') to remove the password from the data.
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
         return res.status(401).json({ msg: 'User not found, authorization denied' });
      }

      // 4. Move to the next step (the controller)
      next();
    } catch (err) {
      console.error(err.message);
      res.status(401).json({ msg: 'Token is not valid, authorization denied' });
    }
  }

  if (!token) {
    res.status(401).json({ msg: 'No token, authorization denied' });
  }
};

module.exports = auth;