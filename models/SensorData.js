const mongoose = require('mongoose');

const sensorDataSchema = new mongoose.Schema({
  deviceId: String,
  temperature: Number,
  pH: Number,
  turbidity: Number,
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SensorData', sensorDataSchema);
