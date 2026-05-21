//Using API versioning ! I m showing here only one version v1 of code but making the folder for 
//other version v2 which could be implemented same like this...
const express = require('express');
const router = express.Router();
const Task = require('../../models/Task');
const { protect, restrictTo } = require('../../middlewares/authMiddleware');

router.use(protect); // Secure all routes below

// GET TASKS (Users see their own, Admins see everything)
router.get('/', async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { user: req.user.id };
    const tasks = await Task.find(query).populate('user', 'name email');
    res.json({ success: true, tasks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE A TASK
router.post('/', async (req, res) => {
  try {
    const task = await Task.create({ title: req.body.title, user: req.user.id });
    res.status(201).json({ success: true, task });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE A TASK (Admin Only constraint example)
router.delete('/:id', restrictTo('admin'), async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Task deleted by Admin' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;