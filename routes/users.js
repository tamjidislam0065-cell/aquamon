const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

/* -----------------------------------
   POST /api/users/register → Register
------------------------------------ */
router.post('/register', async (req, res) => {
  try {
    console.log("🟢 Register request:", req.body);

    const { name, email, password, phone, address } = req.body;

    // Validate required fields
    if (!name || !email || !password)
      return res.status(400).json({ error: 'Name, email, and password are required' });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ error: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashedPassword, phone, address });
    await newUser.save();

    console.log(`✅ User registered successfully: ${email}`);
    res.json({ message: 'User registered successfully' });
  } catch (err) {
    console.error("❌ Registration error:", err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

/* -----------------------------------
   POST /api/users/login → Login
------------------------------------ */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required' });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ error: 'User not found' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword)
      return res.status(401).json({ error: 'Invalid password' });

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id },
      'secret123',
      { expiresIn: '2h' } // Extended session
    );

    console.log(`✅ Login success: ${user.email}`);
    res.json({ token });
  } catch (err) {
    console.error("❌ Login error:", err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

/* -----------------------------------
   GET /api/users/profile → Get user info
------------------------------------ */
router.get('/profile', async (req, res) => {
  const token = req.headers['authorization'];
  if (!token)
    return res.status(403).json({ error: 'No token provided' });

  jwt.verify(token, 'secret123', async (err, decoded) => {
    if (err)
      return res.status(401).json({ error: 'Invalid or expired token' });

    try {
      const user = await User.findById(decoded.userId).select('-password');
      if (!user)
        return res.status(404).json({ error: 'User not found' });

      res.json(user);
    } catch (error) {
      console.error("❌ Profile fetch error:", error.message);
      res.status(500).json({ error: 'Server error' });
    }
  });
});

module.exports = router;
