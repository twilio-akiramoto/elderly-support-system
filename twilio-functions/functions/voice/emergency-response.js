// Intent: Handle user response to emergency alert voice call
// Records acknowledgment or transfers to emergency services
exports.handler = function(context, event, callback) {
  const twiml = new Twilio.twiml.VoiceResponse();
  const digits = event.Digits;
  const alertId = event.alertId;

  if (digits === '1') {
    // Acknowledged
    twiml.say({
      voice: 'alice',
      language: 'en-US'
    }, 'Thank you. Alert acknowledged. You will receive updates via SMS.');

    // TODO: Call backend API to record acknowledgment
    // fetch(`${context.BACKEND_API_URL}/api/alerts/${alertId}/acknowledge`)

  } else if (digits === '2') {
    // Transfer to emergency services
    twiml.say({
      voice: 'alice',
      language: 'en-US'
    }, 'Connecting you to emergency services.');

    twiml.dial('911');
  } else {
    twiml.say({
      voice: 'alice',
      language: 'en-US'
    }, 'Invalid input. Goodbye.');
  }

  return callback(null, twiml);
};
