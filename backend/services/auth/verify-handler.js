const twilioManager = require('../../config/twilio');
const dbManager = require('../../config/database');

// Intent: Handle Twilio Verify 2FA flow for phone number verification
// Ensures only verified phone numbers can receive emergency alerts
class VerifyHandler {
  // Send verification code to phone
  async sendVerificationCode(phoneNumber) {
    try {
      const verification = await twilioManager.sendVerificationCode(phoneNumber);

      return {
        success: true,
        status: verification.status,
        to: verification.to,
        channel: verification.channel
      };
    } catch (error) {
      console.error('Failed to send verification code:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Check verification code
  async checkVerificationCode(phoneNumber, code) {
    try {
      const check = await twilioManager.checkVerificationCode(phoneNumber, code);

      if (check.status === 'approved') {
        // Mark phone as verified in database
        this.markPhoneVerified(phoneNumber);

        return {
          success: true,
          status: check.status
        };
      } else {
        return {
          success: false,
          error: 'Invalid verification code'
        };
      }
    } catch (error) {
      console.error('Failed to check verification code:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Mark phone as verified in database
  markPhoneVerified(phoneNumber) {
    const db = dbManager.getConnection();

    db.prepare(`
      UPDATE users
      SET phone_verified = 1, updated_at = datetime('now')
      WHERE phone = ?
    `).run(phoneNumber);
  }

  // Check if phone is verified
  isPhoneVerified(phoneNumber) {
    const db = dbManager.getConnection();

    const user = db.prepare(`
      SELECT phone_verified FROM users WHERE phone = ?
    `).get(phoneNumber);

    return user && user.phone_verified === 1;
  }
}

module.exports = new VerifyHandler();
