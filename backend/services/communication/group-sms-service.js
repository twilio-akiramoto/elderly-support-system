const twilioManager = require('../../config/twilio');
const dbManager = require('../../config/database');

// Intent: Group SMS chat for family coordination
// Uses Twilio Notify API for efficient group messaging
class GroupSMSService {
  // Send group message to entire family
  async sendGroupMessage(familyGroupId, senderId, message) {
    try {
      // Use Twilio Notify API
      const result = await twilioManager.sendGroupSMS(familyGroupId, message);

      // Record in database
      const db = dbManager.getConnection();
      db.prepare(`
        INSERT INTO group_messages
          (family_group_id, sender_id, message_text, twilio_sid)
        VALUES (?, ?, ?, ?)
      `).run(familyGroupId, senderId, message, result.sid);

      return {
        success: true,
        messageSid: result.sid
      };
    } catch (error) {
      console.error('Failed to send group SMS:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get group message history
  getMessageHistory(familyGroupId, limit = 50) {
    const db = dbManager.getConnection();

    return db.prepare(`
      SELECT gm.*, u.name as sender_name
      FROM group_messages gm
      JOIN users u ON gm.sender_id = u.id
      WHERE gm.family_group_id = ?
      ORDER BY gm.sent_at DESC
      LIMIT ?
    `).all(familyGroupId, limit);
  }
}

module.exports = new GroupSMSService();
