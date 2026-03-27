const dbManager = require('../../config/database');
const twilioManager = require('../../config/twilio');
const optInManager = require('../auth/opt-in-manager');
const redisManager = require('../../config/redis');

// Intent: Emergency alert system with 60-second SMS → Voice escalation
// TIME-CRITICAL: Must escalate within exactly 60 seconds if no acknowledgment
class EmergencyAlertService {
  constructor() {
    this.escalationQueue = null;
  }

  async initialize() {
    try {
      this.escalationQueue = redisManager.getQueue('alertEscalation');
      this.setupQueueProcessor();
      console.log('✓ Emergency Alert Service initialized');
    } catch (error) {
      console.warn('⚠️  Alert escalation queue not available:', error.message);
    }
  }

  // Setup queue processor for escalation checks
  setupQueueProcessor() {
    this.escalationQueue.process(async (job) => {
      const { alertId } = job.data;
      await this.checkAndEscalate(alertId);
    });

    // Error handling
    this.escalationQueue.on('failed', (job, err) => {
      console.error(`Escalation job ${job.id} failed:`, err.message);
    });
  }

  // Trigger emergency alert
  async triggerAlert(alertData) {
    const { elderlyId, alertType, severity, message, triggeredBy } = alertData;

    const db = dbManager.getConnection();

    // Create alert record
    const result = db.prepare(`
      INSERT INTO emergency_alerts
        (elderly_id, alert_type, severity, message)
      VALUES (?, ?, ?, ?)
    `).run(elderlyId, alertType, severity, message);

    const alertId = result.lastInsertRowid;

    // Get elderly info and family
    const elderly = db.prepare(`
      SELECT e.*, fg.id as family_group_id, fg.name as family_name
      FROM elderly e
      JOIN family_groups fg ON e.family_group_id = fg.id
      WHERE e.id = ?
    `).get(elderlyId);

    if (!elderly) {
      throw new Error('Elderly profile not found');
    }

    // Get all opted-in family members
    const familyMembers = optInManager.getOptedInFamilyMembers(elderly.family_group_id);

    if (familyMembers.length === 0) {
      console.warn('No family members opted in for SMS alerts');
      return {
        success: false,
        alertId,
        error: 'No family members available for alerts'
      };
    }

    // Send SMS to all family members
    const smsResults = await this.sendEmergencySMS(alertId, elderly, familyMembers, message);

    // Schedule escalation check for 60 seconds
    if (this.escalationQueue) {
      await this.escalationQueue.add(
        'check',
        { alertId },
        {
          delay: 60000, // Exactly 60 seconds
          attempts: 1,  // No retries (time-sensitive)
          removeOnComplete: true
        }
      );
      console.log(`⏰ Escalation scheduled for alert ${alertId} in 60 seconds`);
    } else {
      console.warn('⚠️  Escalation queue not available - alert will not escalate');
    }

    return {
      success: true,
      alertId,
      smsResults,
      familyMembersNotified: familyMembers.length,
      escalationScheduled: !!this.escalationQueue
    };
  }

  // Send emergency SMS to all family members
  async sendEmergencySMS(alertId, elderly, familyMembers, message) {
    const alertMessage = `🚨 EMERGENCY ALERT 🚨\n\n${elderly.name} needs help!\n\n${message}\n\nReply ACK or click link to acknowledge:\n[Alert ID: ${alertId}]`;

    const results = [];

    for (const member of familyMembers) {
      try {
        const sms = await twilioManager.sendSMS(member.phone, alertMessage);

        // Track notification
        this.recordNotification(alertId, member.id, 'SMS', sms.sid, 'SENT');

        results.push({
          memberId: member.id,
          name: member.name,
          phone: member.phone,
          status: 'sent',
          sid: sms.sid
        });

        console.log(`✓ SMS sent to ${member.name} (${member.phone})`);
      } catch (error) {
        console.error(`✗ Failed to send SMS to ${member.name}:`, error.message);

        this.recordNotification(alertId, member.id, 'SMS', null, 'FAILED', error.message);

        results.push({
          memberId: member.id,
          name: member.name,
          phone: member.phone,
          status: 'failed',
          error: error.message
        });
      }
    }

    return results;
  }

  // Check if alert was acknowledged, escalate to voice if not
  async checkAndEscalate(alertId) {
    const db = dbManager.getConnection();

    const alert = db.prepare(`
      SELECT * FROM emergency_alerts WHERE id = ?
    `).get(alertId);

    if (!alert) {
      console.error(`Alert ${alertId} not found for escalation`);
      return;
    }

    // Check if acknowledged
    if (alert.acknowledged) {
      console.log(`✓ Alert ${alertId} was acknowledged, no escalation needed`);
      return;
    }

    // Not acknowledged - escalate to voice calls
    console.log(`⚠️  Alert ${alertId} NOT acknowledged after 60 seconds - ESCALATING TO VOICE`);

    const elderly = db.prepare(`
      SELECT e.*, fg.id as family_group_id
      FROM elderly e
      JOIN family_groups fg ON e.family_group_id = fg.id
      WHERE e.id = ?
    `).get(alert.elderly_id);

    const familyMembers = optInManager.getOptedInFamilyMembers(elderly.family_group_id);

    // Make voice calls to all family members
    await this.escalateToVoice(alertId, elderly, familyMembers, alert.message);

    // Mark as escalated
    db.prepare(`
      UPDATE emergency_alerts
      SET escalated_to_voice = 1, escalated_at = datetime('now')
      WHERE id = ?
    `).run(alertId);
  }

  // Escalate to voice calls
  async escalateToVoice(alertId, elderly, familyMembers, message) {
    const twimlUrl = `${process.env.TWILIO_FUNCTIONS_BASE_URL}/voice/emergency-alert?alertId=${alertId}&elderlyName=${encodeURIComponent(elderly.name)}&message=${encodeURIComponent(message)}`;

    const results = [];

    for (const member of familyMembers) {
      try {
        const call = await twilioManager.makeCall(member.phone, twimlUrl);

        // Track notification
        this.recordNotification(alertId, member.id, 'VOICE', call.sid, 'SENT');

        results.push({
          memberId: member.id,
          name: member.name,
          phone: member.phone,
          status: 'calling',
          sid: call.sid
        });

        console.log(`📞 Voice call initiated to ${member.name} (${member.phone})`);
      } catch (error) {
        console.error(`✗ Failed to call ${member.name}:`, error.message);

        this.recordNotification(alertId, member.id, 'VOICE', null, 'FAILED', error.message);

        results.push({
          memberId: member.id,
          name: member.name,
          phone: member.phone,
          status: 'failed',
          error: error.message
        });
      }
    }

    return results;
  }

  // Acknowledge alert
  async acknowledgeAlert(alertId, userId) {
    const db = dbManager.getConnection();

    db.prepare(`
      UPDATE emergency_alerts
      SET acknowledged = 1,
          acknowledged_by = ?,
          acknowledged_at = datetime('now')
      WHERE id = ?
    `).run(userId, alertId);

    // Update notification status
    db.prepare(`
      UPDATE alert_notifications
      SET status = 'ACKNOWLEDGED'
      WHERE alert_id = ? AND recipient_id = ?
    `).run(alertId, userId);

    console.log(`✓ Alert ${alertId} acknowledged by user ${userId}`);

    return { success: true, message: 'Alert acknowledged' };
  }

  // Resolve alert
  async resolveAlert(alertId, userId) {
    const db = dbManager.getConnection();

    db.prepare(`
      UPDATE emergency_alerts
      SET resolved = 1, resolved_at = datetime('now')
      WHERE id = ?
    `).run(alertId);

    console.log(`✓ Alert ${alertId} resolved by user ${userId}`);

    return { success: true, message: 'Alert resolved' };
  }

  // Record notification in database
  recordNotification(alertId, recipientId, channel, twilioSid, status, failedReason = null) {
    const db = dbManager.getConnection();

    db.prepare(`
      INSERT INTO alert_notifications
        (alert_id, recipient_id, channel, status, twilio_sid, failed_reason)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(alertId, recipientId, channel, status, twilioSid, failedReason);
  }

  // Get active alerts
  async getActiveAlerts(familyGroupId) {
    const db = dbManager.getConnection();

    return db.prepare(`
      SELECT a.*, e.name as elderly_name, u.name as acknowledged_by_name
      FROM emergency_alerts a
      JOIN elderly e ON a.elderly_id = e.id
      LEFT JOIN users u ON a.acknowledged_by = u.id
      WHERE e.family_group_id = ?
        AND a.resolved = 0
      ORDER BY a.triggered_at DESC
    `).all(familyGroupId);
  }

  // Get alert history
  async getAlertHistory(elderlyId, limit = 50) {
    const db = dbManager.getConnection();

    return db.prepare(`
      SELECT a.*, u.name as acknowledged_by_name
      FROM emergency_alerts a
      LEFT JOIN users u ON a.acknowledged_by = u.id
      WHERE a.elderly_id = ?
      ORDER BY a.triggered_at DESC
      LIMIT ?
    `).all(elderlyId, limit);
  }
}

module.exports = new EmergencyAlertService();
