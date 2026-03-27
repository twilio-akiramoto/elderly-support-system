const twilio = require('twilio');

// Intent: Centralized Twilio client configuration for all communication services
// Supports SMS, Voice, Verify (2FA), and Notify (group messages)
class TwilioManager {
  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID;
    this.authToken = process.env.TWILIO_AUTH_TOKEN;
    this.phoneNumber = process.env.TWILIO_PHONE_NUMBER;
    this.verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;
    this.notifyServiceSid = process.env.TWILIO_NOTIFY_SERVICE_SID;

    if (!this.accountSid || !this.authToken) {
      console.warn('⚠️  Twilio credentials not configured. SMS/Voice features will not work.');
      this.client = null;
      return;
    }

    this.client = twilio(this.accountSid, this.authToken);
    console.log('✓ Twilio client initialized');
  }

  // Send individual SMS
  async sendSMS(to, body) {
    if (!this.client) throw new Error('Twilio not configured');

    return await this.client.messages.create({
      to,
      from: this.phoneNumber,
      body
    });
  }

  // Send SMS with status callback (for delivery tracking)
  async sendTrackedSMS(to, body, statusCallback) {
    if (!this.client) throw new Error('Twilio not configured');

    return await this.client.messages.create({
      to,
      from: this.phoneNumber,
      body,
      statusCallback
    });
  }

  // Make outbound call
  async makeCall(to, twimlUrl) {
    if (!this.client) throw new Error('Twilio not configured');

    return await this.client.calls.create({
      to,
      from: this.phoneNumber,
      url: twimlUrl
    });
  }

  // Send 2FA verification code
  async sendVerificationCode(phoneNumber) {
    if (!this.client) throw new Error('Twilio not configured');

    return await this.client.verify.v2
      .services(this.verifyServiceSid)
      .verifications.create({
        to: phoneNumber,
        channel: 'sms'
      });
  }

  // Check 2FA verification code
  async checkVerificationCode(phoneNumber, code) {
    if (!this.client) throw new Error('Twilio not configured');

    return await this.client.verify.v2
      .services(this.verifyServiceSid)
      .verificationChecks.create({
        to: phoneNumber,
        code: code
      });
  }

  // Send group SMS via Notify API
  async sendGroupSMS(familyId, message) {
    if (!this.client) throw new Error('Twilio not configured');

    return await this.client.notify.v1
      .services(this.notifyServiceSid)
      .notifications.create({
        tag: `family_${familyId}`,
        body: message
      });
  }

  // Subscribe user to family group notifications
  async subscribeToGroup(familyId, phoneNumber, userId) {
    if (!this.client) throw new Error('Twilio not configured');

    return await this.client.notify.v1
      .services(this.notifyServiceSid)
      .bindings.create({
        identity: userId,
        bindingType: 'sms',
        address: phoneNumber,
        tag: [`family_${familyId}`]
      });
  }
}

module.exports = new TwilioManager();
