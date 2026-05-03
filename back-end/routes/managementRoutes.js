const express = require('express');
const router = express.Router();
const Trainer = require('../../models/Trainer');
const GymClass = require('../../models/GymClass');

// 1. Add a Trainer
router.post('/trainers', async (req, res) => {
  try {
    const trainer = new Trainer(req.body);
    await trainer.save();
    res.status(201).json(trainer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Create a Class
router.post('/classes', async (req, res) => {
  try {
    const newClass = new GymClass(req.body);
    await newClass.save();
    res.status(201).json(newClass);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Enroll a Member in a Class
router.post('/classes/enroll', async (req, res) => {
  try {
    const { classId, memberId } = req.body;
    await GymClass.findByIdAndUpdate(classId, { $addToSet: { enrolledMembers: memberId } });
    res.json({ message: "Member enrolled successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;