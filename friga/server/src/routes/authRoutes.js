const express = require('express');
const router = express.Router();
const { register, login, googleLogin, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// POST /api/auth/register — register with name, email, password
router.post('/register', register);

// POST /api/auth/login — authenticate with email and password
router.post('/login', login);

// POST /api/auth/google — exchange Google credential for JWT
router.post('/google', googleLogin);

// GET /api/auth/me — return authenticated user (requires valid JWT)
router.get('/me', protect, getMe);

module.exports = router;
