const express = require('express');
const authService = require('../services/auth/auth-service');
const { authenticateToken } = require('../middleware/auth.middleware');

const router = express.Router();

// Intent: Authentication endpoints for signup, login, verification
// Follows the flow: Signup → Verify Phone → SMS Opt-in → Login

// Sign up new user
router.post('/signup', async (req, res, next) => {
  try {
    const result = await authService.signup(req.body);
    res.status(result.success ? 201 : 400).json(result);
  } catch (error) {
    next(error);
  }
});

// Login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.status(result.success ? 200 : 401).json(result);
  } catch (error) {
    next(error);
  }
});

// Refresh access token
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refreshAccessToken(refreshToken);
    res.status(result.success ? 200 : 401).json(result);
  } catch (error) {
    next(error);
  }
});

// Logout
router.post('/logout', authenticateToken, async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.logout(refreshToken);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Logout from all devices
router.post('/logout-all', authenticateToken, async (req, res, next) => {
  try {
    const result = await authService.logoutAllDevices(req.user.userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Send phone verification code
router.post('/verify/send', authenticateToken, async (req, res, next) => {
  try {
    const result = await authService.sendPhoneVerification(req.user.userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Check phone verification code
router.post('/verify/check', authenticateToken, async (req, res, next) => {
  try {
    const { code } = req.body;
    const result = await authService.verifyPhone(req.user.userId, code);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Confirm SMS opt-in
router.post('/opt-in/confirm', authenticateToken, async (req, res, next) => {
  try {
    const result = await authService.confirmSmsOptIn(req.user.userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get user profile
router.get('/profile', authenticateToken, async (req, res, next) => {
  try {
    const result = await authService.getUserProfile(req.user.userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Update profile (name)
router.patch('/profile', authenticateToken, async (req, res, next) => {
  try {
    const { name } = req.body;
    const result = await authService.updateProfile(req.user.userId, { name });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Change password
router.post('/change-password', authenticateToken, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const result = await authService.changePassword(req.user.userId, currentPassword, newPassword);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Update phone number (requires re-verification)
router.patch('/phone', authenticateToken, async (req, res, next) => {
  try {
    const { phone } = req.body;
    const result = await authService.updatePhone(req.user.userId, phone);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
