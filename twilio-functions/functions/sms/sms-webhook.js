// Intent: Handle incoming SMS messages (opt-in/opt-out, acknowledgments)
// Processes: YES (opt-in), STOP (opt-out), ACK (alert acknowledgment)
exports.handler = async function(context, event, callback) {
  const twiml = new Twilio.twiml.MessagingResponse();

  const from = event.From;
  const body = event.Body ? event.Body.trim().toUpperCase() : '';

  // Handle opt-in
  if (body === 'YES' || body === 'Y') {
    twiml.message('Thank you for opting in! You will now receive emergency alerts and family updates.');
    // TODO: Call backend API to confirm opt-in
    return callback(null, twiml);
  }

  // Handle opt-out
  if (body === 'STOP' || body === 'UNSUBSCRIBE') {
    twiml.message('You have been unsubscribed from SMS notifications. Reply START to opt back in.');
    // TODO: Call backend API to record opt-out
    return callback(null, twiml);
  }

  // Handle alert acknowledgment
  if (body === 'ACK' || body === 'ACKNOWLEDGE') {
    twiml.message('Alert acknowledged. Thank you for responding!');
    // TODO: Call backend API to acknowledge alert
    return callback(null, twiml);
  }

  // Handle re-opt-in
  if (body === 'START') {
    twiml.message('Welcome back! You will now receive emergency alerts and family updates again.');
    // TODO: Call backend API to re-enable opt-in
    return callback(null, twiml);
  }

  // Default response
  twiml.message('Unknown command. Reply ACK to acknowledge alerts, STOP to unsubscribe.');
  return callback(null, twiml);
};
