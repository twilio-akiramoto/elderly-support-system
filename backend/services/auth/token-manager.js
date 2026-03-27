const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const dbManager = require('../../config/database');

// Intent: Secure JWT token management with access + refresh token pattern
// Access tokens expire quickly (30min), refresh tokens last longer (24hr)
class TokenManager {
  constructor() {
    this.accessSecret = process.env.JWT_ACCESS_SECRET;
    this.refreshSecret = process.env.JWT_REFRESH_SECRET;
    this.accessExpiry = process.env.JWT_ACCESS_EXPIRY || '30m';
    this.refreshExpiry = process.env.JWT_REFRESH_EXPIRY || '24h';
  }

  // Generate access token (short-lived, contains user info)
  generateAccessToken(user) {
    const payload = {
      userId: user.id,
      email: user.email,
      phone: user.phone,
      name: user.name,
      type: 'access'
    };

    return jwt.sign(payload, this.accessSecret, {
      expiresIn: this.accessExpiry
    });
  }

  // Generate refresh token (long-lived, stored in database)
  generateRefreshToken(userId) {
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours

    const db = dbManager.getConnection();

    db.prepare(`
      INSERT INTO refresh_tokens (user_id, token, expires_at)
      VALUES (?, ?, ?)
    `).run(userId, token, expiresAt.toISOString());

    return token;
  }

  // Generate both access and refresh tokens
  generateTokenPair(user) {
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
      expiresIn: this.accessExpiry
    };
  }

  // Verify access token
  verifyAccessToken(token) {
    try {
      const decoded = jwt.verify(token, this.accessSecret);
      return { valid: true, decoded };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  // Verify refresh token and get user
  verifyRefreshToken(token) {
    const db = dbManager.getConnection();

    const refreshToken = db.prepare(`
      SELECT rt.*, u.id, u.email, u.phone, u.name
      FROM refresh_tokens rt
      JOIN users u ON rt.user_id = u.id
      WHERE rt.token = ? AND rt.expires_at > datetime('now')
    `).get(token);

    if (!refreshToken) {
      return { valid: false, error: 'Invalid or expired refresh token' };
    }

    return {
      valid: true,
      user: {
        id: refreshToken.id,
        email: refreshToken.email,
        phone: refreshToken.phone,
        name: refreshToken.name
      }
    };
  }

  // Revoke refresh token (logout)
  revokeRefreshToken(token) {
    const db = dbManager.getConnection();

    db.prepare(`
      DELETE FROM refresh_tokens WHERE token = ?
    `).run(token);
  }

  // Revoke all refresh tokens for a user (logout from all devices)
  revokeAllUserTokens(userId) {
    const db = dbManager.getConnection();

    db.prepare(`
      DELETE FROM refresh_tokens WHERE user_id = ?
    `).run(userId);
  }

  // Clean up expired tokens (run periodically)
  cleanupExpiredTokens() {
    const db = dbManager.getConnection();

    const result = db.prepare(`
      DELETE FROM refresh_tokens WHERE expires_at < datetime('now')
    `).run();

    return result.changes;
  }
}

module.exports = new TokenManager();
