const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  phone: String,     // 🆕 added for user contact number
  address: String    // 🆕 added for user address
});

module.exports = mongoose.model('User', userSchema);
