const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const SensorData = require('./models/SensorData');
const userRoutes = require('./routes/users');
const pondRoutes = require('./routes/ponds');
const Alert = require('./models/Alert'); // ✅ alert model

const app = express();
app.use(cors());
app.use(bodyParser.json());
const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));


// ✅ MongoDB connection
mongoose.connect('mongodb+srv://Tamzid:%40Patwary65@cluster0.kdygoco.mongodb.net/aquamon?retryWrites=true&w=majority')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ✅ Register routes
app.use('/api/users', userRoutes);
app.use('/api/ponds', pondRoutes);

// ✅ Route: Receive data from ESP32
app.post('/api/sensors', async (req, res) => {
  try {
    const { deviceId, temperature, pH, turbidity } = req.body;

    if (!deviceId) return res.status(400).send('Missing deviceId');

    const data = new SensorData({ deviceId, temperature, pH, turbidity });
    await data.save();

    // ✅ Check for alerts
    const alerts = [];

    if (temperature > 29) {
      alerts.push({
        deviceId,
        type: 'temperature',
        message: `High Temperature Alert: ${temperature}°C`,
        value: temperature
      });
    }

    if (pH < 6.5 || pH > 8.0) {
      alerts.push({
        deviceId,
        type: 'pH',
        message: `pH Alert: ${pH} is outside safe range (6.5–8.0)`,
        value: pH
      });
    }

    if (alerts.length > 0) {
      await Alert.insertMany(alerts);
      console.log('⚠️ Alerts saved:', alerts);
    }

    res.send('Data saved and alerts processed');
  } catch (err) {
    console.error('❌ Sensor POST error:', err);
    res.status(500).send('Error saving data');
  }
});

// ✅ Route: Get latest sensor data (for live updates)
app.get('/api/sensors/latest/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const latest = await SensorData.findOne({ deviceId }).sort({ timestamp: -1 });
    res.json(latest || {});
  } catch (err) {
    console.error('❌ Error fetching latest data:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Route: Get last 20 sensor readings (for charts)
app.get('/api/sensors/history/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const readings = await SensorData.find({ deviceId })
      .sort({ timestamp: -1 })
      .limit(20);

    res.json(readings.reverse());
  } catch (err) {
    console.error('❌ Error fetching history:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Route: Get all alerts for a device
app.get('/api/alerts/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const alerts = await Alert.find({ deviceId }).sort({ timestamp: -1 }).limit(50);
    res.json(alerts);
  } catch (err) {
    console.error('❌ Alert fetch error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Start the server on port 5500 (single declaration)
const PORT = process.env.PORT || 5500;
app.listen(PORT, '0.0.0.0', () => console.log(`🚀 Server running at http://192.168.68.103:${PORT}`));
