const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: false, // Changed to false for Google Auth compatibility
    unique: true,
    sparse: true,    // Allows null/undefined to be unique
    trim: true,
    minlength: 3
  },
  name: { type: String }, // NEW
  email: { type: String, unique: true, sparse: true }, // NEW
  googleId: { type: String, unique: true, sparse: true }, // NEW
  picture: { type: String }, // NEW
  password: {
    type: String,
    required: false, // Changed to false for Google Auth
    minlength: 6
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', UserSchema);
