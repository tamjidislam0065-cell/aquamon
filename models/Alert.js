const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  deviceId: String,
  type: String, // e.g. "temperature" or "pH"
  message: String,
  value: Number,
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Alert', alertSchema);
