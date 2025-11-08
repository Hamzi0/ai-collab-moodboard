const mongoose = require('mongoose');
const { Schema } = mongoose;

// Define a sub-schema for elements
const ElementSchema = new Schema({
  type: {
    type: String,
    enum: ['image', 'text'],
    required: true,
  },
  content: {
    type: String, // This will store the base64 string for images
    required: true,
  },
}, { timestamps: true });


const BoardSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    default: 'Untitled Board',
  },
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  elements: [ElementSchema], // An array of elements
  
}, { timestamps: true });

module.exports = mongoose.model('Board', BoardSchema);