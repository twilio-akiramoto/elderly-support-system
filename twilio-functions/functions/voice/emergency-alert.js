// Intent: TwiML response for emergency alert voice calls
// Plays urgent message to family member about elderly emergency
exports.handler = function(context, event, callback) {
  const twiml = new Twilio.twiml.VoiceResponse();

  const alertId = event.alertId || 'unknown';
  const elderlyName = event.elderlyName || 'your loved one';
  const message = event.message || 'needs immediate assistance';

  // Play urgent message
  twiml.say({
    voice: 'alice',
    language: 'en-US'
  }, `Emergency alert. ${elderlyName} ${message}. Press 1 to acknowledge this alert, or press 2 to call emergency services.`);

  // Gather response
  const gather = twiml.gather({
    numDigits: 1,
    action: `/voice/emergency-response?alertId=${alertId}`,
    method: 'POST'
  });

  gather.say({
    voice: 'alice',
    language: 'en-US'
  }, 'Press 1 to acknowledge, or 2 for emergency services.');

  // If no input, repeat
  twiml.say({
    voice: 'alice',
    language: 'en-US'
  }, 'No input received. Goodbye.');

  return callback(null, twiml);
};
