const tokenManager = require('../services/auth/token-manager');

// Intent: Protect API routes requiring authentication
// Validates JWT access token and attaches user info to request
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Access token required'
    });
  }

  const result = tokenManager.verifyAccessToken(token);

  if (!result.valid) {
    return res.status(403).json({
      success: false,
      error: 'Invalid or expired token'
    });
  }

  // Attach user info to request
  req.user = result.decoded;
  next();
}

// Intent: Check if user's phone is verified
function requirePhoneVerified(req, res, next) {
  const dbManager = require('../config/database');
  const db = dbManager.getConnection();

  const user = db.prepare(`
    SELECT phone_verified FROM users WHERE id = ?
  `).get(req.user.userId);

  if (!user || user.phone_verified !== 1) {
    return res.status(403).json({
      success: false,
      error: 'Phone verification required'
    });
  }

  next();
}

// Intent: Check if user has opted in to SMS
function requireSmsOptIn(req, res, next) {
  const dbManager = require('../config/database');
  const db = dbManager.getConnection();

  const user = db.prepare(`
    SELECT sms_opt_in FROM users WHERE id = ?
  `).get(req.user.userId);

  if (!user || user.sms_opt_in !== 1) {
    return res.status(403).json({
      success: false,
      error: 'SMS opt-in required for this feature'
    });
  }

  next();
}

module.exports = {
  authenticateToken,
  requirePhoneVerified,
  requireSmsOptIn
};
