const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true, // No two users can have the same email
    lowercase: true,
    trim: true, // Removes any extra spaces
  },
  password: {
    type: String,
    required: true,
  },
  // We can add more later, like 'username'
}, { 
  // This automatically adds 'createdAt' and 'updatedAt' fields
  timestamps: true 
});

module.exports = mongoose.model('User', UserSchema);