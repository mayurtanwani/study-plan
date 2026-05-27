const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Attendance = require('../models/Attendance');

// @route   GET api/attendance
// @desc    Get all user subjects attendance
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const attendance = await Attendance.find({ userId: req.user.id }).sort({ subject: 1 });
    res.json(attendance);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/attendance
// @desc    Add a new subject attendance record
// @access  Private
router.post('/', auth, async (req, res) => {
  const { subject, attended, total } = req.body;

  try {
    // Check if subject already exists for this user
    let existing = await Attendance.findOne({ userId: req.user.id, subject: { $regex: new RegExp(`^${subject}$`, 'i') } });
    if (existing) {
      return res.status(400).json({ msg: 'Subject already exists' });
    }

    const newAttendance = new Attendance({
      subject,
      attended: attended || 0,
      total: total || 0,
      userId: req.user.id
    });

    const record = await newAttendance.save();
    res.json(record);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   PUT api/attendance/:id
// @desc    Update attendance numbers (attended and/or total count)
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { attended, total, subject } = req.body;

  try {
    let record = await Attendance.findById(req.params.id);
    if (!record) return res.status(404).json({ msg: 'Attendance record not found' });

    // Make sure user owns record
    if (record.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    // Build update object
    const updateFields = {};
    if (attended !== undefined) updateFields.attended = Math.max(0, attended);
    if (total !== undefined) updateFields.total = Math.max(0, total);
    if (subject !== undefined) updateFields.subject = subject;

    // Prevent attended from exceeding total classes
    if (updateFields.attended !== undefined && updateFields.total !== undefined) {
      if (updateFields.attended > updateFields.total) {
        return res.status(400).json({ msg: 'Attended classes cannot exceed total classes' });
      }
    } else if (updateFields.attended !== undefined && updateFields.attended > record.total) {
      return res.status(400).json({ msg: 'Attended classes cannot exceed total classes' });
    } else if (updateFields.total !== undefined && record.attended > updateFields.total) {
      return res.status(400).json({ msg: 'Attended classes cannot exceed total classes' });
    }

    record = await Attendance.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );

    res.json(record);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/attendance/:id
// @desc    Remove a subject
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const record = await Attendance.findById(req.params.id);
    if (!record) return res.status(404).json({ msg: 'Attendance record not found' });

    // Make sure user owns record
    if (record.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await Attendance.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Subject removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
