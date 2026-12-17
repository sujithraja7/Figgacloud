const express = require('express');
const router = express.Router();
const { getTasks, createTask, updateTaskStatus } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

// All task routes require authentication
router.use(protect);

// GET  /api/tasks         — fetch all tasks for authenticated user
router.get('/', getTasks);

// POST /api/tasks         — create a new task
router.post('/', createTask);

// PATCH /api/tasks/:id/status — update status of a specific task
router.patch('/:id/status', updateTaskStatus);

module.exports = router;
