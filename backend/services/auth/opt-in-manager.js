const twilioManager = require('../../config/twilio');
const dbManager = require('../../config/database');

// Intent: Manage SMS opt-in consent flow (TCPA compliance)
// Double opt-in: user agrees in signup form, then confirms via SMS reply
class OptInManager {
  // Send opt-in confirmation SMS
  async sendOptInRequest(userId, phoneNumber) {
    const message = `Welcome to Elderly Support! To receive emergency alerts and family updates, reply YES to confirm. Reply STOP anytime to unsubscribe. Msg & data rates may apply.`;

    try {
      const sms = await twilioManager.sendSMS(phoneNumber, message);

      // Track opt-in request
      this.recordOptInRequest(userId);

      return {
        success: true,
        messageSid: sms.sid
      };
    } catch (error) {
      console.error('Failed to send opt-in request:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Record opt-in request in database
  recordOptInRequest(userId) {
    const db = dbManager.getConnection();

    db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, details)
      VALUES (?, 'SMS_OPT_IN_REQUEST', 'user', ?, 'Opt-in SMS sent')
    `).run(userId, userId);
  }

  // Confirm opt-in (when user replies YES)
  confirmOptIn(userId) {
    const db = dbManager.getConnection();

    db.prepare(`
      UPDATE users
      SET sms_opt_in = 1,
          sms_opt_in_date = datetime('now'),
          updated_at = datetime('now')
      WHERE id = ?
    `).run(userId);

    // Audit log
    db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, details)
      VALUES (?, 'SMS_OPT_IN_CONFIRMED', 'user', ?, 'User confirmed SMS opt-in')
    `).run(userId, userId);
  }

  // Handle opt-out (when user replies STOP)
  handleOptOut(phoneNumber) {
    const db = dbManager.getConnection();

    const user = db.prepare(`
      SELECT id FROM users WHERE phone = ?
    `).get(phoneNumber);

    if (user) {
      db.prepare(`
        UPDATE users
        SET sms_opt_in = 0, updated_at = datetime('now')
        WHERE id = ?
      `).run(user.id);

      // Audit log
      db.prepare(`
        INSERT INTO audit_log (user_id, action, entity_type, entity_id, details)
        VALUES (?, 'SMS_OPT_OUT', 'user', ?, 'User opted out of SMS')
      `).run(user.id, user.id);

      return { success: true, message: 'You have been unsubscribed from SMS.' };
    }

    return { success: false, message: 'Phone number not found.' };
  }

  // Check if user has opted in to SMS
  isOptedIn(userId) {
    const db = dbManager.getConnection();

    const user = db.prepare(`
      SELECT sms_opt_in FROM users WHERE id = ?
    `).get(userId);

    return user && user.sms_opt_in === 1;
  }

  // Get all opted-in users in a family
  getOptedInFamilyMembers(familyGroupId) {
    const db = dbManager.getConnection();

    return db.prepare(`
      SELECT u.id, u.phone, u.name
      FROM users u
      JOIN family_members fm ON u.id = fm.user_id
      WHERE fm.family_group_id = ?
        AND u.sms_opt_in = 1
        AND u.phone_verified = 1
    `).all(familyGroupId);
  }
}

module.exports = new OptInManager();
