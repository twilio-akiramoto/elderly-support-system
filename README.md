# Elderly Support System 💙

**Helping Families Care Together**

A comprehensive family coordination platform to help families support elderly relatives who want to age at home. Features emergency alerts, visit planning, event coordination, and daily engagement.

---

## Architecture Overview

This system demonstrates **Architectural Intent** (clear purpose-driven design) and **Vibe Coding** (caring, human-readable code that expresses empathy).

### Key Features

- ✅ **Authentication** - Signup with 2FA SMS and double opt-in (TCPA compliant)
- 🚨 **Emergency Alerts** - SMS → Voice escalation within 60 seconds
- 📅 **Visit Planning** - Fair allocation algorithm for weekend visits
- 🎉 **Event Planning** - Gatherings with food coordination and expense splitting
- 📱 **Daily Engagement** - iPhone app with motivational quotes and funny pictures
- 💬 **Group Communication** - Family SMS chat and conference calls

### Tech Stack

**Backend:**
- Node.js + Express
- SQLite (better-sqlite3)
- Redis + Bull Queue (background jobs)
- Twilio (SMS, Voice, Verify, Notify)
- JWT authentication

**Frontend:**
- React 18 + Material-UI
- Redux Toolkit
- Axios

**iPhone App:**
- React Native
- Push Notifications
- AsyncStorage

---

## Quick Start

### Prerequisites

- Node.js 18+
- Redis 7+ (for background jobs)
- Twilio Account (with credentials)

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your Twilio credentials:
# - TWILIO_ACCOUNT_SID
# - TWILIO_AUTH_TOKEN
# - TWILIO_PHONE_NUMBER
# - TWILIO_VERIFY_SERVICE_SID
# - TWILIO_NOTIFY_SERVICE_SID

# Run database migrations
npm run migrate

# Start Redis (in separate terminal)
redis-server

# Start backend server
npm run dev
```

Server will start on http://localhost:3000

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will start on http://localhost:3001

### 3. iPhone App Setup

```bash
cd iphone-app

# Install dependencies
npm install

# Install iOS dependencies
cd ios && pod install && cd ..

# Run on iOS simulator
npm run ios
```

---

## Project Structure

```
elderly-support-system/
├── backend/                    # Node.js API server
│   ├── config/                # Database, Twilio, Redis config
│   ├── services/              # Business logic
│   │   ├── auth/             # Authentication & verification
│   │   ├── communication/    # Emergency alerts, SMS, voice
│   │   ├── visit-planner/    # Fair visit allocation
│   │   ├── event-planner/    # Events & expense splitting
│   │   └── daily-engagement/ # Daily content delivery
│   ├── routes/               # API endpoints
│   ├── middleware/           # Auth & error handling
│   ├── jobs/                 # Background job processors
│   └── database/
│       └── migrations/       # SQL schema
│
├── frontend/                  # React web app
│   └── src/
│       ├── components/       # UI components
│       ├── redux/           # State management
│       └── services/        # API client
│
├── iphone-app/               # React Native app
│   └── src/
│       ├── screens/         # HomeScreen, HistoryScreen
│       └── services/        # API & push notifications
│
└── twilio-functions/         # Serverless webhooks
    ├── functions/
    │   ├── voice/           # TwiML for emergency calls
    │   └── sms/            # SMS webhook handlers
    └── assets/             # Daily pictures & quotes
```

---

## Critical Implementation Details

### 1. Emergency Alert Escalation ⏰

**TIME-CRITICAL:** Must escalate from SMS → Voice within exactly 60 seconds.

```javascript
// Backend: services/communication/emergency-alert-service.js
// Uses Bull Queue with 60-second delay
await this.escalationQueue.add('check', { alertId }, {
  delay: 60000,      // Exactly 60 seconds
  attempts: 1,       // No retries
  removeOnComplete: true
});
```

**Testing:**
1. Trigger alert via API
2. Verify SMS sent to all family members
3. Wait 60 seconds WITHOUT acknowledging
4. Verify voice calls initiated automatically

### 2. Authentication Flow 🔐

**Complete Flow:**
1. User signs up with email/phone/password
2. Phone verification via Twilio Verify (2FA SMS)
3. User enters verification code
4. Double opt-in SMS sent → user replies YES
5. SMS consent confirmed → ready for alerts

**Testing:**
```bash
# Signup
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","phone":"+1234567890","password":"password123"}'

# Send verification code
curl -X POST http://localhost:3000/api/auth/verify/send \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Check code
curl -X POST http://localhost:3000/api/auth/verify/check \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{"code":"123456"}'
```

### 3. Fair Visit Allocation 👪

**Algorithm Intent:** Distribute visits fairly based on 90-day history.

```javascript
// Priority:
// 1. Lowest visit count
// 2. Least recent visit
// 3. Manual override allowed
```

**Output shows transparent reasoning:**
```
Sarah: 3 visits (recommended for Slot 1)
Mike: 5 visits (recommended for Slot 2)
You: 7 visits (thank you for visiting frequently!)
```

### 4. Expense Splitting 💰

**Algorithm Intent:** Minimize payment transactions.

Example: 4 people, $200 total → $50 per person
- Sarah spent $80 → owed $30
- Mike spent $60 → owed $10
- Lisa spent $40 → owes $10
- Tom spent $20 → owes $30

**Optimized:** 2 transactions instead of 12
- Tom → Sarah: $30
- Lisa → Sarah: $10 (or Lisa → Mike: $10)

---

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/verify/send` - Send 2FA code
- `POST /api/auth/verify/check` - Verify code
- `POST /api/auth/opt-in/confirm` - Confirm SMS opt-in

### Emergency Alerts
- `POST /api/alerts/trigger` - Trigger emergency alert
- `POST /api/alerts/:id/acknowledge` - Acknowledge alert
- `GET /api/alerts/active` - Get active alerts

### Visits (Scaffolded)
- `GET /api/visits/slots` - Get available slots
- `POST /api/visits/slots` - Create slot
- `PUT /api/visits/slots/:id/assign` - Assign to user
- `GET /api/visits/slots/suggested` - Get fair allocations

### Events (Scaffolded)
- `POST /api/events` - Create event
- `POST /api/events/:id/rsvp` - RSVP
- `POST /api/events/:id/expenses` - Add expense
- `GET /api/events/:id/expenses/split` - Get payment split

---

## Twilio Configuration

### Required Services

1. **Twilio Verify** - 2FA SMS verification
   - Create service: https://console.twilio.com/verify/services

2. **Twilio Notify** - Group SMS broadcasts
   - Create service: https://console.twilio.com/notify/services

3. **Twilio Phone Number** - SMS and Voice
   - Purchase number: https://console.twilio.com/phone-numbers

4. **Twilio Functions** - Deploy webhooks
   ```bash
   cd twilio-functions
   twilio serverless:deploy
   ```

### Environment Variables

```bash
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxx
TWILIO_NOTIFY_SERVICE_SID=ISxxxxxxxxxxxxx
TWILIO_FUNCTIONS_BASE_URL=https://your-domain.twil.io
```

---

## Testing Checklist

### Phase 1: Authentication ✅
- [ ] Signup creates user in database
- [ ] 2FA SMS code sent via Twilio Verify
- [ ] Code verification works correctly
- [ ] Double opt-in SMS sent after verification
- [ ] Login returns JWT tokens
- [ ] Token refresh works

### Phase 2: Emergency Alerts ⏰
- [ ] Alert triggers SMS to all family members
- [ ] SMS contains alert details and acknowledgment link
- [ ] Acknowledgment via API marks alert as acknowledged
- [ ] If no acknowledgment after 60 seconds, voice calls initiated
- [ ] Voice call plays TwiML message
- [ ] Pressing 1 in call acknowledges alert

### Phase 3: iPhone App 📱
- [ ] App displays today's daily content
- [ ] Push notification received at 8 AM
- [ ] Content marked as viewed
- [ ] History screen shows previous days
- [ ] Favorites work correctly

---

## Development Roadmap

### ✅ Completed (Phase 1-2)
- Full authentication service with 2FA
- Emergency alert service with 60-second escalation
- Database schema (SQLite)
- Backend API structure
- Frontend authentication components
- iPhone app with daily content display

### 🚧 In Progress (Phase 3-4)
- Visit planner fair allocation algorithm
- Event planner expense splitting algorithm
- WebSocket real-time updates
- Group SMS and conference calls

### 📋 Planned (Phase 5-6)
- Daily content cron job (8 AM delivery)
- Push notification service
- Email notifications via SendGrid
- Frontend: Visit calendar, event planner, alert dashboard

---

## Production Deployment

### AWS Architecture
- **EC2/ECS**: Backend Node.js
- **RDS**: SQLite → PostgreSQL migration
- **ElastiCache**: Redis for Bull Queue
- **S3 + CloudFront**: Frontend hosting
- **Route 53**: DNS

### Estimated Cost
~$70/month for light usage

---

## Support & Contributions

This is a demonstration project showcasing modern architecture patterns for family coordination software.

### Reference Patterns Used
- Authentication: `/Users/akiramoto/Documents/Github/hls-outreach-sms/functions/authentication.js`
- Emergency Alerts: `/Users/akiramoto/Documents/Github/aiAssistantAlertNotifications/functions/available-functions.js`
- Group SMS: `/Users/akiramoto/Documents/Github/function-templates/sms-broadcast/functions/broadcast.protected.js`

---

## License

MIT

---

**Built with ❤️ to help families care together**
