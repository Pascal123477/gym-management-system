const express = require('express');
const router = express.Router();
// ✅ FIXED: Changed ../ to ../../ to reach the models folder at the project root
const GymClass = require('../../models/GymClass');

// Get all classes
router.get('/', async (req, res) => {
  try {
    const classes = await GymClass.find().populate('trainer', 'name specialization');
    res.json(classes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a class
router.post('/create', async (req, res) => {
  try {
    const newClass = new GymClass(req.body);
    await newClass.save();
    res.status(201).json(newClass);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;