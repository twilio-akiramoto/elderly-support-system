const bcrypt = require('bcrypt');
const validator = require('validator');
const dbManager = require('../../config/database');
const tokenManager = require('./token-manager');
const verifyHandler = require('./verify-handler');
const optInManager = require('./opt-in-manager');

// Intent: Complete authentication flow for family members
// Signup → Phone Verification → SMS Opt-in → Login
class AuthService {
  // Sign up new user
  async signup(userData) {
    const { email, phone, name, password } = userData;

    // Validation
    if (!email || !validator.isEmail(email)) {
      return { success: false, error: 'Invalid email address' };
    }

    if (!phone || !validator.isMobilePhone(phone, 'any', { strictMode: false })) {
      return { success: false, error: 'Invalid phone number' };
    }

    if (!name || name.length < 2) {
      return { success: false, error: 'Name must be at least 2 characters' };
    }

    if (!password || password.length < 8) {
      return { success: false, error: 'Password must be at least 8 characters' };
    }

    const db = dbManager.getConnection();

    // Check if email or phone already exists
    const existingUser = db.prepare(`
      SELECT id FROM users WHERE email = ? OR phone = ?
    `).get(email, phone);

    if (existingUser) {
      return { success: false, error: 'Email or phone number already registered' };
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    try {
      const result = db.prepare(`
        INSERT INTO users (email, phone, name, password_hash)
        VALUES (?, ?, ?, ?)
      `).run(email, phone, name, passwordHash);

      const userId = result.lastInsertRowid;

      // Get created user
      const user = db.prepare(`
        SELECT id, email, phone, name, email_verified, phone_verified, sms_opt_in
        FROM users WHERE id = ?
      `).get(userId);

      return {
        success: true,
        user: user,
        message: 'Account created successfully. Please verify your phone number.'
      };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, error: 'Failed to create account' };
    }
  }

  // Login user
  async login(email, password) {
    if (!email || !password) {
      return { success: false, error: 'Email and password are required' };
    }

    const db = dbManager.getConnection();

    // Get user by email
    const user = db.prepare(`
      SELECT id, email, phone, name, password_hash, phone_verified, sms_opt_in
      FROM users WHERE email = ?
    `).get(email);

    if (!user) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Check password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Generate tokens
    const tokens = tokenManager.generateTokenPair(user);

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        phoneVerified: user.phone_verified === 1,
        smsOptIn: user.sms_opt_in === 1
      },
      tokens
    };
  }

  // Refresh access token
  async refreshAccessToken(refreshToken) {
    const result = tokenManager.verifyRefreshToken(refreshToken);

    if (!result.valid) {
      return { success: false, error: result.error };
    }

    // Generate new access token
    const accessToken = tokenManager.generateAccessToken(result.user);

    return {
      success: true,
      accessToken,
      expiresIn: tokenManager.accessExpiry
    };
  }

  // Logout (revoke refresh token)
  async logout(refreshToken) {
    tokenManager.revokeRefreshToken(refreshToken);
    return { success: true, message: 'Logged out successfully' };
  }

  // Logout from all devices
  async logoutAllDevices(userId) {
    tokenManager.revokeAllUserTokens(userId);
    return { success: true, message: 'Logged out from all devices' };
  }

  // Complete phone verification flow
  async sendPhoneVerification(userId) {
    const db = dbManager.getConnection();

    const user = db.prepare(`
      SELECT phone FROM users WHERE id = ?
    `).get(userId);

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    return await verifyHandler.sendVerificationCode(user.phone);
  }

  async verifyPhone(userId, code) {
    const db = dbManager.getConnection();

    const user = db.prepare(`
      SELECT phone FROM users WHERE id = ?
    `).get(userId);

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    const result = await verifyHandler.checkVerificationCode(user.phone, code);

    if (result.success) {
      // After phone verification, send SMS opt-in request
      await optInManager.sendOptInRequest(userId, user.phone);

      return {
        success: true,
        message: 'Phone verified! Check your phone for SMS opt-in confirmation.'
      };
    }

    return result;
  }

  // Confirm SMS opt-in
  async confirmSmsOptIn(userId) {
    optInManager.confirmOptIn(userId);
    return {
      success: true,
      message: 'SMS notifications enabled. You will now receive emergency alerts.'
    };
  }

  // Get user profile
  async getUserProfile(userId) {
    const db = dbManager.getConnection();

    const user = db.prepare(`
      SELECT id, email, phone, name, email_verified, phone_verified, sms_opt_in, created_at
      FROM users WHERE id = ?
    `).get(userId);

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        emailVerified: user.email_verified === 1,
        phoneVerified: user.phone_verified === 1,
        smsOptIn: user.sms_opt_in === 1,
        createdAt: user.created_at
      }
    };
  }

  // Update profile (name)
  async updateProfile(userId, { name }) {
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return { success: false, error: 'Name must be at least 2 characters' };
    }

    const db = dbManager.getConnection();

    try {
      db.prepare(`
        UPDATE users
        SET name = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(name.trim(), userId);

      return {
        success: true,
        message: 'Profile updated successfully'
      };
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, error: 'Failed to update profile' };
    }
  }

  // Change password
  async changePassword(userId, currentPassword, newPassword) {
    if (!currentPassword || !newPassword) {
      return { success: false, error: 'Current and new passwords are required' };
    }

    if (newPassword.length < 8) {
      return { success: false, error: 'New password must be at least 8 characters' };
    }

    const db = dbManager.getConnection();

    try {
      // Get user's current password hash
      const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId);

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Verify current password
      const isValid = await bcrypt.compare(currentPassword, user.password_hash);
      if (!isValid) {
        return { success: false, error: 'Current password is incorrect' };
      }

      // Hash new password
      const newPasswordHash = await bcrypt.hash(newPassword, 10);

      // Update password
      db.prepare(`
        UPDATE users
        SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(newPasswordHash, userId);

      return {
        success: true,
        message: 'Password changed successfully'
      };
    } catch (error) {
      console.error('Change password error:', error);
      return { success: false, error: 'Failed to change password' };
    }
  }

  // Update phone number (requires re-verification)
  async updatePhone(userId, phone) {
    if (!phone || !validator.isMobilePhone(phone, 'any', { strictMode: false })) {
      return { success: false, error: 'Invalid phone number format' };
    }

    const db = dbManager.getConnection();

    try {
      // Check if phone is already taken by another user
      const existing = db.prepare('SELECT id FROM users WHERE phone = ? AND id != ?').get(phone, userId);
      if (existing) {
        return { success: false, error: 'Phone number is already in use' };
      }

      // Update phone and reset verification status
      db.prepare(`
        UPDATE users
        SET phone = ?, phone_verified = 0, sms_opt_in = 0, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(phone, userId);

      return {
        success: true,
        message: 'Phone number updated. Please verify your new number.'
      };
    } catch (error) {
      console.error('Update phone error:', error);
      return { success: false, error: 'Failed to update phone number' };
    }
  }
}

module.exports = new AuthService();
