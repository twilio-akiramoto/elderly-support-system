# Setup Guide - Elderly Support System

Complete step-by-step guide to get the system running locally.

---

## Prerequisites

Before starting, ensure you have:

- ✅ Node.js 18+ installed
- ✅ Redis 7+ installed (for background jobs)
- ✅ Twilio account with credentials ready
- ✅ npm or yarn package manager

---

## Step 1: Twilio Account Setup

### 1.1 Create Twilio Services

Log in to [Twilio Console](https://console.twilio.com) and create:

**1. Verify Service (2FA)**
- Go to: https://console.twilio.com/verify/services
- Click "Create new Service"
- Name: "Elderly Support Verify"
- Copy the Service SID (starts with `VA...`)

**2. Notify Service (Group SMS)**
- Go to: https://console.twilio.com/notify/services
- Click "Create new Messaging Service"
- Name: "Elderly Support Notify"
- Copy the Service SID (starts with `IS...`)

**3. Phone Number**
- Go to: https://console.twilio.com/phone-numbers
- Buy a phone number with SMS and Voice capabilities
- Copy the phone number (format: `+1234567890`)

**4. Get Account Credentials**
- Go to: https://console.twilio.com
- Copy your Account SID (starts with `AC...`)
- Copy your Auth Token (click "Show" to reveal)

---

## Step 2: Backend Setup

### 2.1 Install Dependencies

```bash
cd backend
npm install
```

### 2.2 Configure Environment

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your credentials
nano .env  # or use your preferred editor
```

**Required Configuration:**

```bash
# Twilio Configuration
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_NOTIFY_SERVICE_SID=ISxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# JWT Secrets (CHANGE THESE!)
JWT_ACCESS_SECRET=your-super-secret-access-token-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-token-min-32-chars

# Other settings can use defaults for now
```

### 2.3 Run Database Migrations

```bash
npm run migrate
```

You should see:
```
✓ Database connected
✓ Completed: 001_initial_schema.sql
✓ All migrations completed successfully!
```

### 2.4 Verify Database

```bash
sqlite3 database/elderly-support.db ".tables"
```

Should show 21 tables including: `users`, `emergency_alerts`, `visit_slots`, etc.

---

## Step 3: Start Redis

Redis is required for background job processing (emergency alert escalation).

### macOS (Homebrew)
```bash
brew install redis
brew services start redis
```

### Linux
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

### Docker
```bash
docker run -d -p 6379:6379 redis:7-alpine
```

### Verify Redis is running
```bash
redis-cli ping
# Should return: PONG
```

---

## Step 4: Start Backend Server

```bash
npm run dev
```

You should see:
```
🚀 Starting Elderly Support System Backend...

✓ Database connected
✓ Redis connected
✓ Bull queues initialized: alertEscalation, dailyContent, visitReminders, eventReminders
✓ Emergency Alert Service initialized
✓ Server running on http://localhost:3000
✓ Environment: development

💙 Helping families care together
```

---

## Step 5: Test Authentication Flow

### 5.1 Create Test User

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+1234567890",
    "password": "password123"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "email": "test@example.com",
    "phone": "+1234567890",
    "name": "Test User",
    "email_verified": 0,
    "phone_verified": 0,
    "sms_opt_in": 0
  },
  "message": "Account created successfully. Please verify your phone number."
}
```

### 5.2 Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "user": { ... },
  "tokens": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "a1b2c3d4-...",
    "expiresIn": "30m"
  }
}
```

**Save the accessToken for next steps!**

### 5.3 Send Phone Verification (requires real Twilio credentials)

```bash
curl -X POST http://localhost:3000/api/auth/verify/send \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Expected:**
- Twilio Verify sends SMS to your phone
- You receive a 6-digit code

### 5.4 Check Verification Code

```bash
curl -X POST http://localhost:3000/api/auth/verify/check \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "123456"
  }'
```

**Expected:**
- Phone marked as verified
- SMS opt-in request sent to your phone

---

## Step 6: Test Emergency Alert System

### 6.1 Create Family and Elderly Profile

**Create Family Group:**
```bash
curl -X POST http://localhost:3000/api/families \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Smith Family"
  }'
```

**Create Elderly Profile:**
```bash
curl -X POST http://localhost:3000/api/elderly \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "familyGroupId": 1,
    "name": "Grandma Smith",
    "phone": "+1234567890"
  }'
```

### 6.2 Trigger Emergency Alert

```bash
curl -X POST http://localhost:3000/api/alerts/trigger \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "elderlyId": 1,
    "alertType": "FALL",
    "severity": "EMERGENCY",
    "message": "Grandma has fallen and needs assistance!"
  }'
```

**Expected Flow:**
1. SMS sent to all family members immediately
2. After 60 seconds, if not acknowledged, voice calls initiated
3. Voice call plays emergency message with options

---

## Step 7: Frontend Setup (Optional)

```bash
cd frontend
npm install
npm start
```

Frontend will start on http://localhost:3001

---

## Step 8: iPhone App Setup (Optional)

```bash
cd iphone-app
npm install

# iOS only
cd ios && pod install && cd ..
npm run ios
```

---

## Troubleshooting

### Redis Connection Failed
**Error:** `Redis not available`

**Solution:**
1. Verify Redis is running: `redis-cli ping`
2. Check Redis port: default is 6379
3. Update `.env` if using custom port

### Twilio SMS Not Sending
**Error:** `Failed to send SMS`

**Solution:**
1. Verify Twilio credentials in `.env`
2. Check phone number has SMS capability
3. Check Twilio account balance
4. Review Twilio Console logs

### Database Migration Error
**Error:** `Failed to run migration`

**Solution:**
1. Delete database: `rm database/elderly-support.db`
2. Re-run migration: `npm run migrate`

### Bull Queue Jobs Not Processing
**Error:** Alerts not escalating after 60 seconds

**Solution:**
1. Ensure Redis is running
2. Check backend logs for queue errors
3. Verify background jobs are processing

---

## Next Steps

After successful setup:

1. ✅ Create your family group via API or frontend
2. ✅ Add family members to the group
3. ✅ Create elderly profile
4. ✅ Test emergency alert flow end-to-end
5. ✅ Configure iPhone app with daily content
6. ✅ Deploy Twilio Functions for voice webhooks

---

## Production Deployment

See `README.md` for AWS deployment architecture and cost estimates.

---

## Need Help?

- Check backend logs for detailed error messages
- Review Twilio Console for SMS/Voice logs
- Test Redis connection: `redis-cli ping`
- Verify database tables: `sqlite3 database/elderly-support.db ".tables"`

---

**Built with ❤️ to help families care together**
