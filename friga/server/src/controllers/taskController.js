const mongoose = require('mongoose');
const Task = require('../models/Task');
const { TASK_STATUS_LIST } = require('../utils/constants');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/tasks
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns all tasks belonging to the authenticated user.
 *
 * SECURITY: userId is always taken from req.user.id (set by protect middleware).
 * Clients can never fetch another user's tasks by supplying a different userId.
 */
const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ userId: req.user.id })
      .sort({ createdAt: -1 }) // newest first
      .select('-__v');

    return res.status(200).json({
      success: true,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/tasks
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Creates a new task for the authenticated user.
 *
 * SECURITY: userId is always req.user.id — any userId in req.body is ignored.
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status } = req.body;

    // Validate title
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Title is required and cannot be empty.',
      });
    }

    // Validate status if provided
    if (status !== undefined && !TASK_STATUS_LIST.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${TASK_STATUS_LIST.join(', ')}.`,
      });
    }

    const task = await Task.create({
      userId: req.user.id, // always from authenticated context — never req.body
      title: title.trim(),
      description: description ? String(description).trim() : '',
      status: status || 'Planned',
    });

    return res.status(201).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/tasks/:id/status
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Updates the status of a task owned by the authenticated user.
 *
 * SECURITY: The DB query uses both _id AND userId, so a user cannot update
 * another user's task even if they know its ObjectId.
 */
const updateTaskStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // 1. Validate task ID format (prevents CastError from reaching the DB)
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format.',
      });
    }

    // 2. Validate status value
    if (!status || !TASK_STATUS_LIST.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${TASK_STATUS_LIST.join(', ')}.`,
      });
    }

    // 3. Find task by both _id AND userId — critical ownership check
    const task = await Task.findOneAndUpdate(
      {
        _id: id,
        userId: req.user.id, // ownership enforced at the DB query level
      },
      { status },
      {
        returnDocument: 'after', // return updated document
        runValidators: true,
        select: '-__v',
      }
    );

    // 4. If null → either not found OR doesn't belong to this user
    //    Return 404 either way — do not reveal whether another user's task exists
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, createTask, updateTaskStatus };
