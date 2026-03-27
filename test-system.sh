#!/bin/bash

# Elderly Support System - Quick Test Script
# Tests core functionality without requiring Twilio credentials

set -e

echo "🧪 Testing Elderly Support System..."
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000/api"

# Test 1: Health Check
echo "1️⃣ Testing health check..."
HEALTH=$(curl -s ${BASE_URL}/../health)
if [[ $HEALTH == *"healthy"* ]]; then
    echo -e "${GREEN}✓ Server is healthy${NC}"
else
    echo -e "${RED}✗ Server health check failed${NC}"
    exit 1
fi
echo ""

# Test 2: Signup
echo "2️⃣ Testing user signup..."
SIGNUP_RESPONSE=$(curl -s -X POST ${BASE_URL}/auth/signup \
    -H "Content-Type: application/json" \
    -d '{
        "name": "Test User",
        "email": "test'$(date +%s)'@example.com",
        "phone": "+1'$(date +%s | cut -c1-10)'",
        "password": "password123"
    }')

if [[ $SIGNUP_RESPONSE == *"success\":true"* ]]; then
    echo -e "${GREEN}✓ User signup successful${NC}"
else
    echo -e "${RED}✗ User signup failed${NC}"
    echo "Response: $SIGNUP_RESPONSE"
    exit 1
fi

# Extract email for login
EMAIL=$(echo $SIGNUP_RESPONSE | grep -o '"email":"[^"]*"' | cut -d'"' -f4)
echo "  Created user: $EMAIL"
echo ""

# Test 3: Login
echo "3️⃣ Testing user login..."
LOGIN_RESPONSE=$(curl -s -X POST ${BASE_URL}/auth/login \
    -H "Content-Type: application/json" \
    -d '{
        "email": "'$EMAIL'",
        "password": "password123"
    }')

if [[ $LOGIN_RESPONSE == *"success\":true"* ]] && [[ $LOGIN_RESPONSE == *"accessToken"* ]]; then
    echo -e "${GREEN}✓ Login successful${NC}"
else
    echo -e "${RED}✗ Login failed${NC}"
    echo "Response: $LOGIN_RESPONSE"
    exit 1
fi

# Extract access token
ACCESS_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
echo "  Access token received: ${ACCESS_TOKEN:0:20}..."
echo ""

# Test 4: Get Profile
echo "4️⃣ Testing authenticated request (get profile)..."
PROFILE_RESPONSE=$(curl -s -X GET ${BASE_URL}/auth/profile \
    -H "Authorization: Bearer $ACCESS_TOKEN")

if [[ $PROFILE_RESPONSE == *"success\":true"* ]]; then
    echo -e "${GREEN}✓ Profile retrieval successful${NC}"
else
    echo -e "${RED}✗ Profile retrieval failed${NC}"
    echo "Response: $PROFILE_RESPONSE"
    exit 1
fi
echo ""

# Test 5: Database Check
echo "5️⃣ Testing database..."
cd backend
TABLE_COUNT=$(sqlite3 database/elderly-support.db "SELECT COUNT(*) FROM sqlite_master WHERE type='table';")
if [[ $TABLE_COUNT -ge 21 ]]; then
    echo -e "${GREEN}✓ Database has $TABLE_COUNT tables (expected: 21+)${NC}"
else
    echo -e "${RED}✗ Database has only $TABLE_COUNT tables (expected: 21+)${NC}"
    exit 1
fi
cd ..
echo ""

# Test 6: Redis Check (optional)
echo "6️⃣ Testing Redis connection..."
if redis-cli ping > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Redis is running${NC}"
else
    echo -e "${YELLOW}⚠ Redis is not running (optional for basic testing)${NC}"
fi
echo ""

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${GREEN}✅ All core tests passed!${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Next steps:"
echo "1. Add your Twilio credentials to backend/.env"
echo "2. Test phone verification: POST /api/auth/verify/send"
echo "3. Test emergency alerts: POST /api/alerts/trigger"
echo "4. Start frontend: cd frontend && npm start"
echo "5. Start iPhone app: cd iphone-app && npm run ios"
echo ""
echo "💙 System is ready for development!"
