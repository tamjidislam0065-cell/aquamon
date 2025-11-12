const mongoose = require('mongoose');

const pondSchema = new mongoose.Schema({
  pondName: String,
  location: String,
  size: String,
  deviceId: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Pond', pondSchema);
