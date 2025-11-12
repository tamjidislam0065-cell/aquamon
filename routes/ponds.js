const express = require('express');
const jwt = require('jsonwebtoken');
const Pond = require('../models/Pond');

const router = express.Router();

/* -------------------------------
   Middleware: verify JWT token
--------------------------------*/
function verifyToken(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) return res.status(403).json({ error: 'No token provided' });

  jwt.verify(token, 'secret123', (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    req.userId = decoded.userId;
    next();
  });
}

/* -------------------------------
   GET /api/ponds  → list ponds
--------------------------------*/
router.get('/', verifyToken, async (req, res) => {
  try {
    const ponds = await Pond.find({ userId: req.userId });
    res.json(ponds);
  } catch (err) {
    console.error('❌ Get ponds error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* -------------------------------
   POST /api/ponds/add  → add pond
--------------------------------*/
router.post('/add', verifyToken, async (req, res) => {
  try {
    const { pondName, location, size, deviceId } = req.body;

    if (!pondName || !location || !size || !deviceId)
      return res.status(400).json({ error: 'All fields are required' });

    const pond = new Pond({
      userId: req.userId,
      pondName,
      location,
      size,
      deviceId
    });

    await pond.save();
    res.json({ message: 'Pond added successfully' });
  } catch (err) {
    console.error('❌ Add pond error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* -------------------------------
   DELETE /api/ponds/:id  → delete pond
--------------------------------*/
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const pond = await Pond.findOne({ _id: req.params.id, userId: req.userId });
    if (!pond)
      return res.status(404).json({ error: 'Pond not found or unauthorized' });

    await pond.deleteOne();
    res.json({ message: 'Pond deleted successfully' });
  } catch (err) {
    console.error('❌ Delete pond error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
