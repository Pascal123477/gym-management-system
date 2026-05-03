const express = require('express');
const router = express.Router();

// 🛠️ PATH DEBUGGER: This helps us find exactly why the server can't find the model
const path = require('path');
console.log('--- 🛡️ TRAINER ROUTE SYSTEM CHECK ---');
// ✅ FIXED: Now looking two levels up to find the models folder outside the back-end folder
console.log('Looking for Trainer model in:', path.join(__dirname, '../../models/Trainer'));

const Trainer = require('../../models/Trainer'); // ✅ FIXED: Changed ../ to ../../

// Get all trainers
router.get('/', async (req, res) => {
  try {
    const trainers = await Trainer.find();
    res.json(trainers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a trainer
router.post('/add', async (req, res) => {
  try {
    const newTrainer = new Trainer(req.body);
    await newTrainer.save();
    res.status(201).json(newTrainer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;