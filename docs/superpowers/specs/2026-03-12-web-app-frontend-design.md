# Web Application Frontend Design Specification

**Project:** Elderly Support System - Family Coordination Dashboard
**Date:** 2026-03-12
**Status:** Approved
**Authors:** Alberto Kiramoto, Claude Sonnet 4.5

---

## Executive Summary

A comprehensive React 18 web dashboard enabling families to coordinate care for elderly relatives through emergency alerts, visit planning, event coordination, and family management. The application integrates with an existing Express API backend and provides role-based access control for ADMIN, CAREGIVER, and SUPPORTER roles.

**Key Features:**
- Complete authentication flow with 2FA and SMS opt-in
- Family management with member coordination and elderly profiles
- Time-critical emergency alert system with auto-polling
- Fair visit allocation algorithm with transparent recommendations
- Event planning with RSVP tracking and optimized expense splitting

---

## 1. Technical Architecture

### 1.1 Tech Stack

**Core Framework:**
- React 18.x - Modern hooks-based architecture
- Material-UI (MUI) v5 - Component library and design system
- Redux Toolkit - State management
- RTK Query - API client with caching
- React Router v6 - Client-side routing
- Axios - HTTP client (via RTK Query base query)

**Development Tools:**
- Create React App - Project bootstrapping
- ESLint + Prettier - Code quality
- Jest + React Testing Library - Testing

**Build & Deploy:**
- npm - Package management
- Environment variables via .env files
- Production build optimized for S3 + CloudFront hosting

### 1.2 Project Structure

```
frontend/
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── sounds/
│       └── alert.mp3               # Emergency alert sound
├── src/
│   ├── app/
│   │   ├── store.js                # Redux store configuration
│   │   ├── router.js               # React Router setup
│   │   └── theme.js                # MUI theme customization
│   ├── features/
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   │   ├── LoginForm.jsx
│   │   │   │   ├── SignupForm.jsx
│   │   │   │   ├── PhoneVerificationForm.jsx
│   │   │   │   └── SmsOptInPrompt.jsx
│   │   │   ├── pages/
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   ├── SignupPage.jsx
│   │   │   │   ├── PhoneVerificationPage.jsx
│   │   │   │   └── SmsOptInPage.jsx
│   │   │   ├── authSlice.js        # Auth state management
│   │   │   └── authApi.js          # RTK Query endpoints
│   │   ├── families/
│   │   │   ├── components/
│   │   │   │   ├── FamilyCard.jsx
│   │   │   │   ├── MemberList.jsx
│   │   │   │   ├── MemberCard.jsx
│   │   │   │   ├── ElderlyProfileCard.jsx
│   │   │   │   ├── CreateFamilyDialog.jsx
│   │   │   │   ├── AddMemberDialog.jsx
│   │   │   │   ├── EditMemberDialog.jsx
│   │   │   │   ├── RemoveMemberDialog.jsx
│   │   │   │   └── AddElderlyDialog.jsx
│   │   │   ├── pages/
│   │   │   │   ├── FamiliesListPage.jsx
│   │   │   │   └── FamilyDetailsPage.jsx
│   │   │   ├── familiesSlice.js
│   │   │   └── familiesApi.js
│   │   ├── alerts/
│   │   │   ├── components/
│   │   │   │   ├── ActiveAlertCard.jsx
│   │   │   │   ├── AlertHistoryTimeline.jsx
│   │   │   │   ├── TriggerAlertDialog.jsx
│   │   │   │   └── AlertBadge.jsx
│   │   │   ├── pages/
│   │   │   │   ├── AlertsDashboardPage.jsx
│   │   │   │   └── TriggerAlertPage.jsx
│   │   │   ├── alertsSlice.js
│   │   │   └── alertsApi.js
│   │   ├── visits/
│   │   │   ├── components/
│   │   │   │   ├── VisitCalendar.jsx
│   │   │   │   ├── VisitSlotCard.jsx
│   │   │   │   ├── VisitDetailsDialog.jsx
│   │   │   │   ├── CreateSlotDialog.jsx
│   │   │   │   ├── FairAllocationPanel.jsx
│   │   │   │   └── VisitHistoryChart.jsx
│   │   │   ├── pages/
│   │   │   │   └── VisitsCalendarPage.jsx
│   │   │   ├── visitsSlice.js
│   │   │   └── visitsApi.js
│   │   └── events/
│   │       ├── components/
│   │       │   ├── EventCard.jsx
│   │       │   ├── CreateEventDialog.jsx
│   │       │   ├── RSVPDialog.jsx
│   │       │   ├── RSVPList.jsx
│   │       │   ├── FoodCoordinationTab.jsx
│   │       │   ├── AddFoodItemDialog.jsx
│   │       │   ├── ExpensesTab.jsx
│   │       │   ├── AddExpenseDialog.jsx
│   │       │   ├── ExpenseSummaryCard.jsx
│   │       │   ├── PaymentsTab.jsx
│   │       │   └── PaymentPlanCard.jsx
│   │       ├── pages/
│   │       │   ├── EventsListPage.jsx
│   │       │   └── EventDetailsPage.jsx
│   │       ├── eventsSlice.js
│   │       └── eventsApi.js
│   ├── shared/
│   │   ├── components/
│   │   │   ├── Layout/
│   │   │   │   ├── AppLayout.jsx        # Main layout container
│   │   │   │   ├── Sidebar.jsx          # Persistent sidebar navigation
│   │   │   │   └── Header.jsx           # Top header bar
│   │   │   ├── ProtectedRoute.jsx       # Route guard component
│   │   │   ├── LoadingSpinner.jsx       # Loading state component
│   │   │   ├── ErrorBoundary.jsx        # Error handling wrapper
│   │   │   └── RoleBadge.jsx            # Role display component
│   │   ├── hooks/
│   │   │   ├── useAuth.js               # Auth state hook
│   │   │   ├── usePolling.js            # Alert polling hook
│   │   │   └── useNotifications.js      # Browser notifications
│   │   └── utils/
│   │       ├── formatters.js            # Date, currency, phone formatting
│   │       ├── validators.js            # Form validation helpers
│   │       └── constants.js             # App-wide constants
│   ├── App.jsx                          # Root component
│   ├── index.js                         # Entry point
│   └── index.css                        # Global styles
├── package.json
├── .env.example
└── .gitignore
```

### 1.3 Architecture Patterns

**Feature-Based Organization:**
- Each feature (auth, families, alerts, visits, events) is self-contained
- Related components, pages, state, and API calls live together
- Easy to find code, clear ownership, scales well

**Data Flow:**
1. User interaction in React component
2. Component dispatches RTK Query mutation/query
3. RTK Query makes HTTP request to backend API
4. Backend processes request, returns response
5. RTK Query updates Redux cache and state
6. Components re-render with new data

**State Management Strategy:**
- **Server State:** Managed by RTK Query (API data, caching, loading states)
- **Client State:** Managed by Redux slices (UI state, user preferences)
- **Local State:** React useState for component-specific state

---

## 2. Authentication System

### 2.1 Authentication Flow

**Complete User Journey:**

1. **Signup** (`/signup`)
   - User enters: name, email, phone, password, confirm password
   - Frontend validates: email format, phone format, password strength, passwords match
   - POST `/api/auth/signup` → creates account
   - Backend returns user object and tokens
   - Auto-redirect to `/verify-phone`

2. **Phone Verification** (`/verify-phone`)
   - Display user's masked phone: `+1 (469) ***-8516`
   - Button: "Send Verification Code" → POST `/api/auth/verify/send`
   - Twilio sends 6-digit code via SMS
   - User enters code in 6-digit input field
   - Button: "Verify Code" → POST `/api/auth/verify/check`
   - Success → marks phone_verified = true
   - Auto-redirect to `/opt-in`

3. **SMS Opt-In** (`/opt-in`)
   - Explains: "To receive emergency alerts, reply YES to the SMS we just sent"
   - Backend automatically sends opt-in SMS after phone verification
   - User checks phone, replies "YES" to SMS
   - Button: "I've Confirmed" → POST `/api/auth/opt-in/confirm`
   - Success → marks sms_opt_in = true
   - Redirect to `/dashboard`

4. **Login** (`/login`)
   - User enters: email, password
   - POST `/api/auth/login` → returns user + tokens
   - Store accessToken in Redux state (memory)
   - Store refreshToken in localStorage (persists)
   - Redirect to `/dashboard`

5. **Auto-Login on Return**
   - App loads → check localStorage for refreshToken
   - If found → POST `/api/auth/refresh` → get new accessToken
   - Update Redux state with user + accessToken
   - User automatically logged in

### 2.2 Token Management

**Token Storage:**
```javascript
// Redux state (authSlice)
{
  user: {
    id: 1,
    email: "akiramot@gmail.com",
    name: "Alberto Kiramoto",
    phone: "+14697348516",
    phoneVerified: true,
    smsOptIn: false
  },
  tokens: {
    accessToken: "eyJhbG...",  // In memory only
    refreshToken: "uuid",       // Also in localStorage
    expiresIn: "30m"
  },
  status: "idle" | "loading" | "succeeded" | "failed",
  error: null
}

// localStorage
{
  "refreshToken": "7a9085c1-f815-4854-9b73-4378c3c74409"
}
```

**Token Injection (RTK Query Base Query):**
```javascript
// app/store.js
const baseQuery = fetchBaseQuery({
  baseUrl: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.tokens?.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    // Access token expired, try refresh
    const refreshToken = localStorage.getItem('refreshToken');

    if (refreshToken) {
      const refreshResult = await baseQuery({
        url: '/auth/refresh',
        method: 'POST',
        body: { refreshToken }
      }, api, extraOptions);

      if (refreshResult.data) {
        // Store new access token
        api.dispatch(setTokens(refreshResult.data));
        // Retry original request
        result = await baseQuery(args, api, extraOptions);
      } else {
        // Refresh failed, logout
        api.dispatch(logout());
        window.location.href = '/login';
      }
    }
  }

  return result;
};
```

**Logout Process:**
```javascript
const logout = () => {
  // Call backend to invalidate refresh token
  await authApi.logout(refreshToken);

  // Clear Redux state
  dispatch(authSlice.actions.clearAuth());

  // Clear localStorage
  localStorage.removeItem('refreshToken');

  // Redirect to login
  navigate('/login');
};
```

### 2.3 Protected Routes

**Route Configuration:**
```javascript
// app/router.js
<Routes>
  {/* Public routes */}
  <Route path="/login" element={<LoginPage />} />
  <Route path="/signup" element={<SignupPage />} />

  {/* Auth-required routes */}
  <Route element={<ProtectedRoute />}>
    <Route path="/verify-phone" element={<PhoneVerificationPage />} />
    <Route path="/opt-in" element={<SmsOptInPage />} />

    {/* Main app routes */}
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/families" element={<FamiliesListPage />} />
    <Route path="/families/:familyId" element={<FamilyDetailsPage />} />
    <Route path="/alerts" element={<AlertsDashboardPage />} />
    <Route path="/visits" element={<VisitsCalendarPage />} />
    <Route path="/events" element={<EventsListPage />} />
    <Route path="/events/:eventId" element={<EventDetailsPage />} />
  </Route>
</Routes>
```

**ProtectedRoute Component:**
```javascript
// shared/components/ProtectedRoute.jsx
const ProtectedRoute = () => {
  const { user, tokens } = useSelector(state => state.auth);
  const location = useLocation();

  // Not logged in
  if (!tokens?.accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but phone not verified (except on verify page)
  if (!user.phoneVerified && location.pathname !== '/verify-phone') {
    return <Navigate to="/verify-phone" replace />;
  }

  // Phone verified but SMS not opted in (except on opt-in page)
  if (user.phoneVerified && !user.smsOptIn && location.pathname !== '/opt-in') {
    return <Navigate to="/opt-in" replace />;
  }

  // All checks passed
  return <Outlet />;
};
```

### 2.4 RTK Query Endpoints

**Auth API:**
```javascript
// features/auth/authApi.js
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials
      })
    }),
    signup: builder.mutation({
      query: (userData) => ({
        url: '/auth/signup',
        method: 'POST',
        body: userData
      })
    }),
    sendVerification: builder.mutation({
      query: () => ({
        url: '/auth/verify/send',
        method: 'POST'
      })
    }),
    checkVerification: builder.mutation({
      query: (code) => ({
        url: '/auth/verify/check',
        method: 'POST',
        body: { code }
      })
    }),
    confirmOptIn: builder.mutation({
      query: () => ({
        url: '/auth/opt-in/confirm',
        method: 'POST'
      })
    }),
    refreshToken: builder.mutation({
      query: (refreshToken) => ({
        url: '/auth/refresh',
        method: 'POST',
        body: { refreshToken }
      })
    }),
    logout: builder.mutation({
      query: (refreshToken) => ({
        url: '/auth/logout',
        method: 'POST',
        body: { refreshToken }
      })
    })
  })
});
```

---

## 3. Family Management System

### 3.1 Feature Overview

Family management is the core of the application - it enables users to create family groups, add members with specific roles, and manage elderly profiles.

**Role Hierarchy:**
- **ADMIN** - Full control (create/delete family, manage members, add elderly)
- **CAREGIVER** - Can add elderly profiles, view all data, trigger alerts
- **SUPPORTER** - Read-only, can view family data and trigger alerts

### 3.2 Pages & Components

**FamiliesListPage (`/families`):**

Layout:
- Header with "My Families" title
- Floating Action Button (FAB) "Create Family" (bottom-right)
- Grid of family cards (responsive: 1 column mobile, 2 tablet, 3 desktop)
- Empty state if no families

Family Card shows:
- Family name (large, bold)
- User's role badge (color-coded chip)
- Member count with icon (👥 3 members)
- Elderly count with icon (👴 2 elderly)
- Created date (subtitle)
- Click entire card → navigate to `/families/:familyId`

**FamilyDetailsPage (`/families/:familyId`):**

Layout:
- Header with family name (editable by ADMIN via inline edit icon)
- Three-tab interface: Overview, Elderly Profiles, Settings
- Breadcrumb navigation: Families > [Family Name]

**Overview Tab:**
- Members section (table):
  - Columns: Avatar, Name, Email, Phone, Role, Relationship, Actions
  - Role badges color-coded: ADMIN (red), CAREGIVER (blue), SUPPORTER (green)
  - Actions column (ADMIN only): Edit icon, Remove icon
  - "Add Member" button at top (ADMIN only)
  - Sort by: Role (ADMIN first), then join date

- Quick stats cards at top:
  - Total members
  - Total elderly profiles
  - Your role
  - Family created date

**Elderly Profiles Tab:**
- Card grid layout (responsive)
- Each elderly card shows:
  - Name (large)
  - Date of birth (if provided)
  - Phone number (formatted)
  - Timezone
  - Created date
  - Click card → future: detailed elderly profile page
- "Add Elderly Profile" button (ADMIN/CAREGIVER only)
- Empty state: "No elderly profiles yet. Add one to get started."

**Settings Tab (ADMIN only):**
- Family settings card:
  - Edit family name field with Save button
  - Delete family button (red, with confirmation)
    - Disabled if elderly profiles exist
    - Shows error: "Remove all elderly profiles before deleting family"
- Membership card:
  - Leave family button (disabled if you're last ADMIN)
  - Shows warning: "Transfer admin role to another member first"

### 3.3 Dialogs & Modals

**CreateFamilyDialog:**
```
Title: Create Family

[Text field: Family Name]
Helper: 2-100 characters

[Cancel] [Create]
```
- Validates name length
- On success: Navigate to new family details page

**AddMemberDialog:**
```
Title: Add Family Member

[Email field with validation]
Helper: User must have an account

[Role dropdown]
Options: ADMIN, CAREGIVER, SUPPORTER
Helper text explains permissions:
- ADMIN: Full control
- CAREGIVER: Can add elderly, trigger alerts
- SUPPORTER: View only, trigger alerts

[Relationship field (optional)]
Placeholder: Son, Daughter, Friend, etc.

[Cancel] [Add Member]
```
- Shows error if user not found: "This user hasn't signed up yet"
- Shows error if already member: "User is already part of this family"

**EditMemberDialog:**
```
Title: Edit Member

Member: [Name] ([Email])

[Role dropdown]
Disabled if editing yourself

[Relationship field]

[Cancel] [Save]
```

**RemoveMemberDialog:**
```
Title: Confirm Removal

Are you sure you want to remove [Name] from this family?

[Shows warning if removing last ADMIN]

[Cancel] [Remove]
```

**AddElderlyDialog:**
```
Title: Add Elderly Profile

[Name field (required)]
Helper: Full name of elderly family member

[Date of Birth field (optional)]
Date picker

[Phone Number field (optional)]
Format validation: +1 (XXX) XXX-XXXX

[Timezone dropdown]
Common US timezones, default: America/Los_Angeles

[Cancel] [Add Profile]
```

### 3.4 State Management

**Redux Slice (familiesSlice.js):**
```javascript
{
  families: [
    {
      id: 2,
      name: "Kiramoto Family",
      role: "ADMIN",
      relationship: null,
      memberCount: 1,
      elderlyCount: 2,
      createdAt: "2026-03-12 21:04:42"
    }
  ],
  currentFamily: {
    id: 2,
    name: "Kiramoto Family",
    createdBy: 1,
    createdAt: "2026-03-12 21:04:42",
    userRole: "ADMIN",
    members: [
      {
        id: 3,
        userId: 1,
        name: "Alberto Kiramoto",
        email: "akiramot@gmail.com",
        phone: "+14697348516",
        role: "ADMIN",
        relationship: null,
        joinedAt: "2026-03-12 21:04:42"
      }
    ],
    elderly: [
      {
        id: 2,
        name: "Tacaco Kiramoto",
        dateOfBirth: null,
        phone: null,
        timezone: "America/Los_Angeles",
        createdAt: "2026-03-12 21:05:45"
      }
    ]
  },
  status: "idle" | "loading" | "succeeded" | "failed",
  error: null
}
```

**RTK Query Endpoints:**
```javascript
// features/families/familiesApi.js
export const familiesApi = createApi({
  reducerPath: 'familiesApi',
  baseQuery,
  tagTypes: ['Family', 'Families'],
  endpoints: (builder) => ({
    getFamilies: builder.query({
      query: () => '/families',
      providesTags: ['Families']
    }),
    getFamilyDetails: builder.query({
      query: (familyId) => `/families/${familyId}`,
      providesTags: (result, error, familyId) => [{ type: 'Family', id: familyId }]
    }),
    createFamily: builder.mutation({
      query: (name) => ({
        url: '/families',
        method: 'POST',
        body: { name }
      }),
      invalidatesTags: ['Families']
    }),
    updateFamily: builder.mutation({
      query: ({ familyId, name }) => ({
        url: `/families/${familyId}`,
        method: 'PATCH',
        body: { name }
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId },
        'Families'
      ]
    }),
    deleteFamily: builder.mutation({
      query: (familyId) => ({
        url: `/families/${familyId}`,
        method: 'DELETE'
      }),
      invalidatesTags: ['Families']
    }),
    addMember: builder.mutation({
      query: ({ familyId, memberData }) => ({
        url: `/families/${familyId}/members`,
        method: 'POST',
        body: memberData
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId }
      ]
    }),
    updateMember: builder.mutation({
      query: ({ familyId, memberId, updates }) => ({
        url: `/families/${familyId}/members/${memberId}`,
        method: 'PATCH',
        body: updates
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId }
      ]
    }),
    removeMember: builder.mutation({
      query: ({ familyId, memberId }) => ({
        url: `/families/${familyId}/members/${memberId}`,
        method: 'DELETE'
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId }
      ]
    }),
    leaveFamily: builder.mutation({
      query: (familyId) => ({
        url: `/families/${familyId}/leave`,
        method: 'POST'
      }),
      invalidatesTags: ['Families']
    }),
    addElderly: builder.mutation({
      query: ({ familyId, elderlyData }) => ({
        url: `/families/${familyId}/elderly`,
        method: 'POST',
        body: elderlyData
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId },
        'Families'
      ]
    }),
    getElderlyProfiles: builder.query({
      query: (familyId) => `/families/${familyId}/elderly`,
      providesTags: (result, error, familyId) => [
        { type: 'Family', id: familyId }
      ]
    })
  })
});
```

### 3.5 Permission-Based UI

Components conditionally render based on user's role in current family:

```jsx
// In FamilyDetailsPage
const { currentFamily } = useSelector(state => state.families);
const userRole = currentFamily.userRole;

// Show Add Member button only to ADMIN
{userRole === 'ADMIN' && (
  <Button
    variant="contained"
    startIcon={<PersonAddIcon />}
    onClick={handleAddMember}
  >
    Add Member
  </Button>
)}

// Show Add Elderly button to ADMIN or CAREGIVER
{(userRole === 'ADMIN' || userRole === 'CAREGIVER') && (
  <Button
    variant="contained"
    startIcon={<AddIcon />}
    onClick={handleAddElderly}
  >
    Add Elderly Profile
  </Button>
)}

// Show Settings tab only to ADMIN
<Tabs value={currentTab} onChange={handleTabChange}>
  <Tab label="Overview" />
  <Tab label="Elderly Profiles" />
  {userRole === 'ADMIN' && <Tab label="Settings" />}
</Tabs>
```

---

## 4. Emergency Alert System

### 4.1 Feature Overview

Time-critical emergency coordination system that notifies all family members via SMS when an alert is triggered. Alerts escalate to voice calls after 60 seconds if unacknowledged.

**Critical Requirements:**
- Auto-poll every 15 seconds for new alerts
- Visual countdown showing time until voice escalation
- Sound notification when new alert detected
- Browser notification support
- Clear acknowledgment workflow

### 4.2 Pages & Components

**AlertsDashboardPage (`/alerts`):**

Layout:
- Auto-refreshes every 15 seconds (RTK Query polling)
- Badge on sidebar menu item shows active alert count

**Active Alerts Section (Top):**
- Full-width cards with red borders
- If no active alerts: Green success banner "All Clear - No Active Alerts"
- Alert cards show:
  - Alert type icon + label (large, prominent)
  - Elderly name (large, bold)
  - Severity badge (color-coded)
  - Message text (user-entered description)
  - Triggered by (name + timestamp)
  - Time since triggered (updates live: "2 minutes ago")
  - Countdown to voice escalation if < 60 seconds: "Voice calls in 45s..."
  - "Acknowledge Alert" button (large, primary color)
- After acknowledgment:
  - Border changes to green
  - Shows "Acknowledged by [name] at [time]"
  - Button changes to "Mark as Resolved"
- After 60 seconds without acknowledgment:
  - Badge shows "Voice Escalated"
  - Timeline shows escalation event

**Alert History Section (Bottom):**
- Vertical timeline (MUI Timeline component)
- Shows last 30 days of alerts
- Each timeline item:
  - Date/time on left
  - Dot colored by outcome:
    - Red: Escalated to voice
    - Yellow: Acknowledged within 60s
    - Green: Resolved
  - Card on right with alert details:
    - Alert type + severity
    - Elderly name
    - Triggered by
    - Acknowledged by + time to acknowledgment
    - Resolved timestamp
  - Click to expand full details

**TriggerAlertPage (`/alerts/trigger`):**

Layout:
- Form to create emergency alert
- Warning banner if phone not verified or SMS not opted in
- "You need to complete verification to trigger alerts"

Form fields:
- Elderly dropdown (from user's families)
- Alert type dropdown:
  - FALL (red icon)
  - MEDICAL (orange icon)
  - CONFUSION (yellow icon)
  - WANDERING (blue icon)
  - OTHER (gray icon)
- Severity dropdown: LOW, MEDIUM, HIGH, EMERGENCY (default: EMERGENCY)
- Message textarea: "Describe the situation..."
- Preview panel:
  - "This alert will be sent to:"
  - List of family members (names + phone numbers)
- "Trigger Emergency Alert" button (large, red, prominent)

Confirmation dialog on trigger:
```
This will send SMS alerts to 3 family members.

Are you sure you want to trigger this emergency alert?

[Cancel] [Trigger Alert]
```

### 4.3 Polling & Real-Time Updates

**Polling Implementation:**
```javascript
// In AlertsDashboardPage
const { data: activeAlerts, isLoading } = useGetActiveAlertsQuery(undefined, {
  pollingInterval: 15000,  // Poll every 15 seconds
  skipPollingIfUnfocused: true,  // Pause when tab hidden
  refetchOnMountOrArgChange: true
});

// Detect new alerts
const prevCountRef = useRef(0);
useEffect(() => {
  if (activeAlerts?.length > prevCountRef.current) {
    // New alert detected
    playAlertSound();
    showBrowserNotification();
  }
  prevCountRef.current = activeAlerts?.length || 0;
}, [activeAlerts]);
```

**Sound Notification:**
```javascript
const playAlertSound = () => {
  const audio = new Audio('/sounds/alert.mp3');
  audio.volume = 0.8;
  audio.play().catch(err => {
    console.error('Failed to play alert sound:', err);
  });
};
```

**Browser Notification:**
```javascript
const showBrowserNotification = () => {
  if (Notification.permission === 'granted') {
    new Notification('Emergency Alert', {
      body: 'New emergency alert triggered. Check the dashboard immediately.',
      icon: '/favicon.ico',
      requireInteraction: true,  // Stay visible until user dismisses
      tag: 'emergency-alert'     // Replace previous notification
    });
  } else if (Notification.permission === 'default') {
    Notification.requestPermission();
  }
};

// Request permission on first visit
useEffect(() => {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}, []);
```

### 4.4 State Management

**Redux Slice (alertsSlice.js):**
```javascript
{
  activeAlerts: [
    {
      id: 1,
      elderlyId: 2,
      elderlyName: "Tacaco Kiramoto",
      alertType: "FALL",
      severity: "EMERGENCY",
      message: "Grandma fell in the bathroom",
      triggeredAt: "2026-03-12T21:30:00Z",
      triggeredBy: 1,
      triggeredByName: "Alberto Kiramoto",
      acknowledged: false,
      acknowledgedBy: null,
      acknowledgedAt: null,
      escalatedToVoice: false,
      escalatedAt: null
    }
  ],
  alertHistory: [
    {
      id: 2,
      elderlyId: 2,
      elderlyName: "Tacaco Kiramoto",
      alertType: "MEDICAL",
      severity: "HIGH",
      message: "Chest pain reported",
      triggeredAt: "2026-03-10T15:20:00Z",
      triggeredBy: 3,
      triggeredByName: "Jane Caregiver",
      acknowledged: true,
      acknowledgedBy: 1,
      acknowledgedByName: "Alberto Kiramoto",
      acknowledgedAt: "2026-03-10T15:20:45Z",
      timeToAcknowledgment: 45,  // seconds
      escalatedToVoice: false,
      resolved: true,
      resolvedAt: "2026-03-10T16:00:00Z"
    }
  ],
  pollingEnabled: true,
  lastPollTime: "2026-03-12T21:30:15Z",
  notificationPermission: "default" | "granted" | "denied",
  status: "idle" | "loading" | "succeeded" | "failed",
  error: null
}
```

**RTK Query Endpoints:**
```javascript
// features/alerts/alertsApi.js
export const alertsApi = createApi({
  reducerPath: 'alertsApi',
  baseQuery,
  tagTypes: ['ActiveAlerts', 'AlertHistory'],
  endpoints: (builder) => ({
    getActiveAlerts: builder.query({
      query: () => '/alerts/active',
      providesTags: ['ActiveAlerts']
    }),
    getAlertHistory: builder.query({
      query: ({ elderlyId, limit = 50 }) =>
        `/alerts/history/${elderlyId}?limit=${limit}`,
      providesTags: ['AlertHistory']
    }),
    triggerAlert: builder.mutation({
      query: (alertData) => ({
        url: '/alerts/trigger',
        method: 'POST',
        body: alertData
      }),
      invalidatesTags: ['ActiveAlerts']
    }),
    acknowledgeAlert: builder.mutation({
      query: (alertId) => ({
        url: `/alerts/${alertId}/acknowledge`,
        method: 'POST'
      }),
      invalidatesTags: ['ActiveAlerts', 'AlertHistory']
    }),
    resolveAlert: builder.mutation({
      query: (alertId) => ({
        url: `/alerts/${alertId}/resolve`,
        method: 'POST'
      }),
      invalidatesTags: ['ActiveAlerts', 'AlertHistory']
    })
  })
});
```

### 4.5 Alert Type Configuration

**Alert Types with Visual Treatment:**

```javascript
// shared/utils/constants.js
export const ALERT_TYPES = {
  FALL: {
    label: 'Fall Detected',
    icon: '🚨',
    color: '#d32f2f',  // Red
    priority: 1
  },
  MEDICAL: {
    label: 'Medical Emergency',
    icon: '🏥',
    color: '#f57c00',  // Orange
    priority: 2
  },
  CONFUSION: {
    label: 'Confusion/Disorientation',
    icon: '🤔',
    color: '#fbc02d',  // Yellow
    priority: 3
  },
  WANDERING: {
    label: 'Wandering',
    icon: '🚶',
    color: '#1976d2',  // Blue
    priority: 4
  },
  OTHER: {
    label: 'Other Alert',
    icon: '⚠️',
    color: '#757575',  // Gray
    priority: 5
  }
};

export const SEVERITY_LEVELS = {
  LOW: { label: 'Low', color: '#4caf50' },
  MEDIUM: { label: 'Medium', color: '#ff9800' },
  HIGH: { label: 'High', color: '#f44336' },
  EMERGENCY: { label: 'Emergency', color: '#b71c1c' }
};
```

---

## 5. Visit Planning System

### 5.1 Feature Overview

Helps families fairly distribute weekend visits to elderly relatives using a 90-day history algorithm. Shows transparent recommendations based on visit count and recency.

**Key Concepts:**
- Fair allocation algorithm prioritizes members who visited least recently
- Visual calendar showing upcoming visit slots
- Slots can be assigned by ADMIN or volunteered for by any member
- History tracking shows visit distribution across family

### 5.2 Pages & Components

**VisitsCalendarPage (`/visits`):**

Layout:
- Toggle between Calendar View and List View
- Filter sidebar (left):
  - Elderly selector (if multiple in family)
  - Status filter: All, Open, Assigned, Completed, Cancelled
  - Date range picker
- Main calendar area (center)
- Fair Allocation Panel (right sidebar)
- "Create Visit Slot" FAB (ADMIN only)

**Calendar View:**
- Full month calendar (MUI Date components)
- Visit slots shown as colored events on dates
- Color coding:
  - Gray: Open (unassigned)
  - Blue: Assigned
  - Green: Completed
  - Red: Cancelled (with strikethrough)
- Click date → shows slots for that day
- Click slot → opens VisitDetailsDialog

**List View:**
- Chronological list of upcoming slots
- Each row shows:
  - Date (grouped by week)
  - Time range
  - Elderly name (if multiple)
  - Status badge
  - Assigned to (avatar + name if assigned)
  - Quick actions: Volunteer, View Details

**Fair Allocation Panel (Right Sidebar):**
- Title: "Visit Recommendations"
- Subtitle: "Based on last 90 days"
- List of family members sorted by recommendation:

  ```
  ⭐ Sarah Johnson (Recommended)
     3 visits | Last: 18 days ago
     "Lowest visit count"

  Mike Rodriguez
     5 visits | Last: 8 days ago
     "Moderate contribution"

  You (Alberto Kiramoto)
     7 visits | Last: 2 days ago
     "Thank you for visiting! 🙏"
  ```

- Each member shows:
  - Star icon if recommended
  - Visit count badge
  - Days since last visit
  - Reasoning text
  - Tooltip on hover: Full algorithm explanation

- "Why?" info icon opens explanation dialog:
  ```
  Fair Allocation Algorithm

  We recommend family members based on:
  1. Lowest visit count (last 90 days)
  2. Most days since last visit
  3. Equal distribution across family

  Sarah is recommended because she has the
  lowest visit count (3) and hasn't visited
  in 18 days. This ensures everyone contributes
  fairly to caring for your loved ones.
  ```

- Visit History Chart (below list):
  - Bar chart showing visits per member
  - Color-coded: Green (fair share), Yellow (slightly high), Red (very high)
  - Fairness score: "85% fair distribution"

### 5.3 Dialogs & Components

**CreateSlotDialog:**
```
Title: Create Visit Slot

[Elderly dropdown]
Select which family member this visit is for

[Date picker]
Default: Next Saturday

[Start time picker]
Default: 2:00 PM

[End time picker]
Validates: Must be after start time

Smart Suggestions:
[Morning 9-11 AM] [Afternoon 2-4 PM] [Evening 5-7 PM]

[Notes field (optional)]
Any special instructions?

□ Auto-assign to recommended member

[Cancel] [Create]
```

**VisitDetailsDialog:**
```
Title: Visit Details

Date: Saturday, March 15, 2026
Time: 2:00 PM - 4:00 PM
Elderly: Tacaco Kiramoto
Status: [ASSIGNED badge]

Assigned to: Alberto Kiramoto
Assigned: March 12, 2026

Notes: (empty or user-entered text)

Actions (context-dependent):
- If OPEN + ADMIN: [Assign to Member dropdown]
- If OPEN + any role: [Volunteer for Visit button]
- If ASSIGNED to you: [Mark as Completed] [Cancel Visit]
- If ADMIN: [Edit Slot] [Delete Slot]

[Close]
```

**VisitHistoryChart Component:**
- Uses Recharts or Chart.js
- X-axis: Family member names
- Y-axis: Visit count (0-10)
- Bars colored by fairness:
  - Green: Within 1 of average
  - Yellow: 2-3 above average
  - Red: 4+ above average
- Average line drawn across chart
- Hover tooltip shows exact counts

### 5.4 State Management

**Redux Slice (visitsSlice.js):**
```javascript
{
  slots: [
    {
      id: 1,
      elderlyId: 2,
      elderlyName: "Tacaco Kiramoto",
      slotDate: "2026-03-15",
      timeStart: "14:00",
      timeEnd: "16:00",
      status: "ASSIGNED",
      assignedTo: 1,
      assignedToName: "Alberto Kiramoto",
      assignedAt: "2026-03-12T20:00:00Z",
      completedAt: null,
      notes: null,
      createdBy: 1,
      createdAt: "2026-03-12T19:00:00Z"
    }
  ],
  fairAllocation: {
    elderlyId: 2,
    recommendations: [
      {
        userId: 3,
        name: "Jane Caregiver",
        visitCount: 2,
        lastVisitDate: "2026-02-28",
        daysSinceLastVisit: 12,
        recommended: true,
        reason: "Lowest visit count in family",
        fairnessScore: 95
      },
      {
        userId: 1,
        name: "Alberto Kiramoto",
        visitCount: 5,
        lastVisitDate: "2026-03-10",
        daysSinceLastVisit: 2,
        recommended: false,
        reason: "Recently visited",
        fairnessScore: 70
      }
    ],
    overallFairnessScore: 75,
    lastCalculated: "2026-03-12T20:00:00Z"
  },
  filters: {
    elderlyId: null,
    status: "ALL",
    dateRange: {
      start: "2026-03-01",
      end: "2026-03-31"
    }
  },
  viewMode: "calendar" | "list",
  selectedDate: "2026-03-15",
  status: "idle" | "loading" | "succeeded" | "failed",
  error: null
}
```

**RTK Query Endpoints:**
```javascript
// features/visits/visitsApi.js
export const visitsApi = createApi({
  reducerPath: 'visitsApi',
  baseQuery,
  tagTypes: ['VisitSlots', 'FairAllocation', 'VisitHistory'],
  endpoints: (builder) => ({
    getVisitSlots: builder.query({
      query: ({ elderlyId, startDate, endDate }) =>
        `/visits/slots?elderlyId=${elderlyId}&start=${startDate}&end=${endDate}`,
      providesTags: ['VisitSlots']
    }),
    createVisitSlot: builder.mutation({
      query: (slotData) => ({
        url: '/visits/slots',
        method: 'POST',
        body: slotData
      }),
      invalidatesTags: ['VisitSlots', 'FairAllocation']
    }),
    updateVisitSlot: builder.mutation({
      query: ({ slotId, updates }) => ({
        url: `/visits/slots/${slotId}`,
        method: 'PATCH',
        body: updates
      }),
      invalidatesTags: ['VisitSlots']
    }),
    deleteVisitSlot: builder.mutation({
      query: (slotId) => ({
        url: `/visits/slots/${slotId}`,
        method: 'DELETE'
      }),
      invalidatesTags: ['VisitSlots', 'FairAllocation']
    }),
    assignVisit: builder.mutation({
      query: ({ slotId, userId }) => ({
        url: `/visits/slots/${slotId}/assign`,
        method: 'PUT',
        body: { userId }
      }),
      invalidatesTags: ['VisitSlots', 'FairAllocation']
    }),
    volunteerForVisit: builder.mutation({
      query: (slotId) => ({
        url: `/visits/slots/${slotId}/volunteer`,
        method: 'PUT'
      }),
      invalidatesTags: ['VisitSlots', 'FairAllocation']
    }),
    completeVisit: builder.mutation({
      query: ({ slotId, notes }) => ({
        url: `/visits/slots/${slotId}/complete`,
        method: 'PUT',
        body: { notes }
      }),
      invalidatesTags: ['VisitSlots', 'FairAllocation', 'VisitHistory']
    }),
    cancelVisit: builder.mutation({
      query: ({ slotId, reason }) => ({
        url: `/visits/slots/${slotId}/cancel`,
        method: 'PUT',
        body: { reason }
      }),
      invalidatesTags: ['VisitSlots', 'FairAllocation']
    }),
    getFairAllocation: builder.query({
      query: (elderlyId) => `/visits/slots/suggested?elderlyId=${elderlyId}`,
      providesTags: ['FairAllocation']
    }),
    getVisitHistory: builder.query({
      query: ({ elderlyId, days = 90 }) =>
        `/visits/history?elderlyId=${elderlyId}&days=${days}`,
      providesTags: ['VisitHistory']
    })
  })
});
```

### 5.5 Fair Allocation Algorithm Display

The UI transparently shows how the algorithm works:

**Algorithm Explanation Card:**
```
How Fair Allocation Works

1. Track visits over last 90 days
2. Calculate each member's contribution
3. Recommend members with:
   ✓ Lowest visit count
   ✓ Most days since last visit
   ✓ Below average contribution

Goal: Ensure everyone contributes fairly to
caring for your loved ones.
```

**Member Card Example:**
```
[Avatar]
Sarah Johnson ⭐ Recommended

3 visits in last 90 days
Last visit: 18 days ago

Recommended because:
• Lowest visit count in family
• Fair distribution ensures balanced care
• Below average (family avg: 5 visits)

[Hover for details]
```

---

## 6. Event Planning System

### 6.1 Feature Overview

Complete event coordination system for family gatherings (birthdays, holidays) with RSVP tracking, food coordination across 6 categories, expense tracking, and optimized payment settlement.

**Key Features:**
- RSVP system with guest counts
- Food coordination by category (drinks, sides, mains, decorations, dessert, plasticware)
- Expense tracking with automatic per-person calculation
- Payment optimization algorithm (minimize transactions)

### 6.2 Pages & Components

**EventsListPage (`/events`):**

Layout:
- Filter tabs: Upcoming | Past | All
- Grid view of event cards (responsive: 1 col mobile, 2 tablet, 3 desktop)
- "Create Event" FAB (ADMIN/CAREGIVER only)

Event Card Preview shows:
- Event title (large)
- Date + time
- Location (with map pin icon)
- Elderly honoree (avatar + name)
- Status badge (Planning/Active/Completed/Cancelled)
- RSVP summary with icons: "5 attending, 2 maybe, 1 not attending"
- Budget progress bar: "$120 / $200 collected"
- Click card → navigate to `/events/:eventId`

Empty state:
```
No events planned yet

Create an event to celebrate together with
your family and loved ones.

[Create Event button]
```

**EventDetailsPage (`/events/:eventId`):**

Layout:
- Header section (top):
  - Event title (editable by creator via inline edit)
  - Date, time, location
  - Status badge
  - Elderly honoree (avatar + name)
  - Description
  - Created by + date
  - Quick action buttons: Update RSVP, Add Expense

- Tab interface (4 tabs):
  - Overview
  - Food Coordination
  - Expenses
  - Payments

**Overview Tab:**

Sections:
1. **RSVP Summary Card:**
   - Pie chart: Attending (green), Maybe (yellow), Not Attending (red)
   - Total guest count
   - "Update My RSVP" button (prominent)

2. **RSVP List:**
   - Table with columns: Name, Status, Guests, Notes, RSVP Date
   - Status badges colored by response
   - Sort by: Status (attending first), then name

3. **Quick Stats Grid:**
   - Total attendees
   - Food items (assigned / total needed)
   - Total expenses
   - Payments (completed / pending)

**Food Coordination Tab:**

Layout:
- Six collapsible category cards:
  - 🥤 Drinks
  - 🥗 Sides
  - 🍗 Mains
  - 🎀 Decorations
  - 🍰 Dessert
  - 🍽️ Plasticware

Each category card shows:
- Header: Category name + item count (3 of 5 assigned)
- Progress bar showing assignment %
- List of items:
  ```
  ✅ Caesar Salad (Serves 8)
     Alberto K. [Confirmed]

  ⏱️ Potato Salad (Large bowl)
     Jane C. [Assigned]

  ⚠️ Green Beans
     [I'll bring this button]
  ```

- Status indicators:
  - ✅ Confirmed (green check)
  - ⏱️ Assigned (yellow clock)
  - ⚠️ Needed (red warning)
  - 🚚 Delivered (blue truck)

- Actions per item:
  - If unassigned: "I'll bring this" button
  - If assigned to you: "Mark as Confirmed" | "Can't bring" buttons
  - If confirmed by you: "Mark as Delivered" button (on event day)
  - If ADMIN: Edit/Remove icons

- "Add Item" button at bottom of each category

**Expenses Tab:**

Layout:
- Expense summary card at top:
  ```
  Total Expenses: $200
  Attendees: 4 people
  Per-Person Share: $50
  ```

- Member balance table:
  ```
  Member          Paid    Share   Balance
  --------------------------------------
  Sarah J.        $80     $50     +$30 ✅
  Mike R.         $60     $50     +$10 ✅
  Lisa M.         $40     $50     -$10 ❌
  Tom S.          $20     $50     -$30 ❌
  ```
  - Green check = owed money
  - Red X = owes money
  - Gray equals = even

- Expense list (below):
  - Table with columns: Description, Amount, Category, Paid By, Date, Receipt, Actions
  - Sort by: Date (most recent first)
  - Each row expandable for notes
  - ADMIN: Edit/Delete icons
  - Anyone: "Add Expense" button

- Spending by category chart (pie chart):
  - Shows breakdown: Drinks 20%, Mains 40%, etc.

**Payments Tab:**

Layout:
- Algorithm explanation card (top):
  ```
  Optimized Payment Plan

  Before optimization: 12 possible transactions
  After optimization: 2 transactions

  This minimizes hassle and makes settling up quick!

  [Learn More about the algorithm]
  ```

- Payment plan visualization:
  - Visual diagram with arrows showing money flow
  - Each payment shows: From → To: Amount

  ```
  Tom S. ──────$30────→ Sarah J.

  Lisa M. ────$10─────→ Mike R.
  ```

- Payment cards (below diagram):
  ```
  [Card]
  Tom S. → Sarah J.
  Amount: $30

  Status: [Pending badge]

  [If you're Tom: "Mark as Paid" button]
  [If you're Sarah: "Confirm Receipt" button]
  ```

- Payment status tracking:
  - Pending (gray)
  - Paid (blue) - Tom marked as paid
  - Received (green) - Sarah confirmed receipt
  - Disputed (red) - Needs resolution

### 6.3 Dialogs & Components

**CreateEventDialog:**
```
Title: Create Event

[Event Title]
e.g., "Tacaco's 76th Birthday Party"

[Elderly Selector]
Who is this event for?

[Date Picker]

[Time Picker (optional)]

[Location]
e.g., "Family Home" or full address

[Description]
What's the occasion?

[Total Budget (optional)]
For tracking purposes

[Cancel] [Create Event]
```

**RSVPDialog:**
```
Title: Update RSVP

Current Status: [Attending badge]

○ Attending
○ Maybe
○ Not Attending

[Guest Count]
Including yourself: [1 ▼]

[Notes (optional)]
Dietary restrictions, arrival time, etc.

Last updated: 2 days ago

[Cancel] [Save RSVP]
```

**AddFoodItemDialog:**
```
Title: Add Food Item

[Category (pre-selected)]
Sides

[Item Name]
e.g., "Caesar Salad"

[Quantity/Size]
e.g., "Serves 8-10" or "Large bowl"

☑ Assign to me

[Notes (optional)]
e.g., "Vegetarian option"

[Cancel] [Add Item]
```

**AddExpenseDialog:**
```
Title: Add Expense

[Description]
e.g., "Paper plates and napkins"

[Amount]
$ [_____]

[Category]
Plasticware ▼

[Paid By]
Alberto Kiramoto ▼

[Date]
[Today ▼]

[Receipt Upload (future)]
[Upload button]

[Cancel] [Add Expense]
```

### 6.4 State Management

**Redux Slice (eventsSlice.js):**
```javascript
{
  events: [
    {
      id: 1,
      familyId: 2,
      elderlyId: 2,
      elderlyName: "Tacaco Kiramoto",
      title: "Tacaco's 76th Birthday",
      description: "Celebrating grandma's birthday",
      eventDate: "2026-03-22",
      eventTime: "14:00",
      location: "Family Home",
      totalBudget: 200,
      fundsCollected: 120,
      status: "ACTIVE",
      createdBy: 1,
      createdByName: "Alberto Kiramoto",
      createdAt: "2026-03-10T20:00:00Z",
      rsvpSummary: {
        attending: 5,
        maybe: 2,
        notAttending: 1,
        totalGuests: 8
      }
    }
  ],
  currentEvent: {
    id: 1,
    ...eventDetails,
    rsvps: [
      {
        id: 1,
        userId: 1,
        userName: "Alberto Kiramoto",
        userAvatar: "/avatars/1.jpg",
        status: "ATTENDING",
        guestsCount: 2,
        notes: "Bringing my wife",
        rsvpAt: "2026-03-11T10:00:00Z"
      }
    ],
    foodItems: [
      {
        id: 1,
        category: "mains",
        itemName: "Grilled Chicken",
        quantity: "Serves 10",
        assignedTo: 1,
        assignedToName: "Alberto Kiramoto",
        status: "CONFIRMED",
        confirmedAt: "2026-03-15T10:00:00Z",
        deliveredAt: null,
        notes: null
      }
    ],
    expenses: [
      {
        id: 1,
        paidBy: 1,
        paidByName: "Alberto Kiramoto",
        description: "Chicken and vegetables",
        amount: 80,
        category: "mains",
        receiptUrl: null,
        paidAt: "2026-03-20T15:00:00Z"
      }
    ],
    expenseSummary: {
      totalExpenses: 200,
      totalAttendees: 4,
      perPersonShare: 50,
      memberBalances: [
        {
          userId: 1,
          name: "Alberto Kiramoto",
          paid: 80,
          share: 50,
          balance: 30,  // Owed
          status: "owed"
        },
        {
          userId: 3,
          name: "Tom Smith",
          paid: 20,
          share: 50,
          balance: -30,  // Owes
          status: "owes"
        }
      ]
    },
    paymentPlan: {
      transactions: [
        {
          id: 1,
          fromUserId: 3,
          fromUserName: "Tom Smith",
          toUserId: 1,
          toUserName: "Alberto Kiramoto",
          amount: 30,
          status: "PENDING",
          paidAt: null,
          receivedAt: null
        }
      ],
      optimizationSummary: {
        originalTransactionCount: 12,
        optimizedTransactionCount: 2,
        savingsPercentage: 83
      }
    }
  },
  filters: {
    status: "UPCOMING"
  },
  status: "idle" | "loading" | "succeeded" | "failed",
  error: null
}
```

**RTK Query Endpoints:**
```javascript
// features/events/eventsApi.js
export const eventsApi = createApi({
  reducerPath: 'eventsApi',
  baseQuery,
  tagTypes: ['Events', 'Event', 'RSVPs', 'FoodItems', 'Expenses', 'Payments'],
  endpoints: (builder) => ({
    getEvents: builder.query({
      query: ({ familyId, status }) =>
        `/events?familyId=${familyId}&status=${status}`,
      providesTags: ['Events']
    }),
    getEventDetails: builder.query({
      query: (eventId) => `/events/${eventId}`,
      providesTags: (result, error, eventId) => [{ type: 'Event', id: eventId }]
    }),
    createEvent: builder.mutation({
      query: (eventData) => ({
        url: '/events',
        method: 'POST',
        body: eventData
      }),
      invalidatesTags: ['Events']
    }),
    updateEvent: builder.mutation({
      query: ({ eventId, updates }) => ({
        url: `/events/${eventId}`,
        method: 'PATCH',
        body: updates
      }),
      invalidatesTags: (result, error, { eventId }) => [
        { type: 'Event', id: eventId },
        'Events'
      ]
    }),
    deleteEvent: builder.mutation({
      query: (eventId) => ({
        url: `/events/${eventId}`,
        method: 'DELETE'
      }),
      invalidatesTags: ['Events']
    }),

    // RSVP endpoints
    updateRSVP: builder.mutation({
      query: ({ eventId, rsvpData }) => ({
        url: `/events/${eventId}/rsvp`,
        method: 'POST',
        body: rsvpData
      }),
      invalidatesTags: (result, error, { eventId }) => [
        { type: 'Event', id: eventId },
        'RSVPs'
      ]
    }),

    // Food coordination endpoints
    addFoodItem: builder.mutation({
      query: ({ eventId, itemData }) => ({
        url: `/events/${eventId}/food`,
        method: 'POST',
        body: itemData
      }),
      invalidatesTags: (result, error, { eventId }) => [
        { type: 'Event', id: eventId },
        'FoodItems'
      ]
    }),
    updateFoodItem: builder.mutation({
      query: ({ eventId, itemId, updates }) => ({
        url: `/events/${eventId}/food/${itemId}`,
        method: 'PATCH',
        body: updates
      }),
      invalidatesTags: (result, error, { eventId }) => [
        { type: 'Event', id: eventId },
        'FoodItems'
      ]
    }),
    deleteFoodItem: builder.mutation({
      query: ({ eventId, itemId }) => ({
        url: `/events/${eventId}/food/${itemId}`,
        method: 'DELETE'
      }),
      invalidatesTags: (result, error, { eventId }) => [
        { type: 'Event', id: eventId },
        'FoodItems'
      ]
    }),

    // Expense endpoints
    addExpense: builder.mutation({
      query: ({ eventId, expenseData }) => ({
        url: `/events/${eventId}/expenses`,
        method: 'POST',
        body: expenseData
      }),
      invalidatesTags: (result, error, { eventId }) => [
        { type: 'Event', id: eventId },
        'Expenses',
        'Payments'
      ]
    }),
    updateExpense: builder.mutation({
      query: ({ eventId, expenseId, updates }) => ({
        url: `/events/${eventId}/expenses/${expenseId}`,
        method: 'PATCH',
        body: updates
      }),
      invalidatesTags: (result, error, { eventId }) => [
        { type: 'Event', id: eventId },
        'Expenses',
        'Payments'
      ]
    }),
    deleteExpense: builder.mutation({
      query: ({ eventId, expenseId }) => ({
        url: `/events/${eventId}/expenses/${expenseId}`,
        method: 'DELETE'
      }),
      invalidatesTags: (result, error, { eventId }) => [
        { type: 'Event', id: eventId },
        'Expenses',
        'Payments'
      ]
    }),

    // Payment endpoints
    getPaymentSplit: builder.query({
      query: (eventId) => `/events/${eventId}/expenses/split`,
      providesTags: ['Payments']
    }),
    updatePaymentStatus: builder.mutation({
      query: ({ eventId, paymentId, status }) => ({
        url: `/events/${eventId}/payments/${paymentId}`,
        method: 'PATCH',
        body: { status }
      }),
      invalidatesTags: ['Payments']
    })
  })
});
```

### 6.5 Expense Splitting Algorithm Display

The UI transparently shows the optimization:

**Algorithm Explanation:**
```
Expense Splitting Made Simple

1. Calculate Total Expenses: $200
2. Divide by Attendees: 4 people → $50 each
3. Determine who owes/is owed:
   • Sarah paid $80 → owed $30
   • Mike paid $60 → owed $10
   • Lisa paid $40 → owes $10
   • Tom paid $20 → owes $30

4. Optimize Payments:
   Instead of 12 possible transactions,
   we need only 2:
   • Tom → Sarah: $30
   • Lisa → Mike: $10

This saves time and reduces confusion!
```

**Visual Payment Flow:**
```
Before Optimization:
Everyone could owe everyone else
= 4 × 3 = 12 transactions

After Optimization:
Tom ────$30────→ Sarah
Lisa ───$10────→ Mike

Only 2 transactions needed!
83% reduction in payments
```

---

## 7. Shared Components & Layout

### 7.1 Layout System

**AppLayout Component:**
```jsx
// shared/components/Layout/AppLayout.jsx
<Box sx={{ display: 'flex' }}>
  <Sidebar />
  <Box component="main" sx={{ flexGrow: 1 }}>
    <Header />
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Outlet />  {/* Route content renders here */}
    </Container>
  </Box>
</Box>
```

**Sidebar Component:**
- Persistent left sidebar (240px width)
- Collapses to icons only on mobile (<md breakpoint)
- Navigation items:
  ```
  Dashboard (home icon)
  Families (group icon)
  Alerts (notification icon) + badge showing active count
  Visits (calendar icon)
  Events (celebration icon)
  ───────
  Profile (person icon)
  Settings (gear icon)
  Logout (exit icon)
  ```
- Active route highlighted (primary color background)
- User avatar + name at bottom (on desktop)

**Header Component:**
- Top bar across content area
- Left: Breadcrumb navigation (e.g., "Families > Kiramoto Family")
- Right: User menu dropdown (avatar + name)
  - Profile
  - Settings
  - Logout

### 7.2 Material-UI Theme

**Custom Theme Configuration:**
```javascript
// app/theme.js
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',  // Blue
      light: '#42a5f5',
      dark: '#1565c0'
    },
    secondary: {
      main: '#dc004e',  // Pink/Red for alerts
      light: '#f50057',
      dark: '#c51162'
    },
    success: {
      main: '#4caf50'
    },
    warning: {
      main: '#ff9800'
    },
    error: {
      main: '#f44336'
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff'
    }
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 500
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 500
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 500
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 500
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500
    }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',  // Don't uppercase buttons
          borderRadius: 8
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }
      }
    }
  }
});
```

### 7.3 Shared Utility Components

**RoleBadge Component:**
```jsx
// shared/components/RoleBadge.jsx
const roleColors = {
  ADMIN: 'error',      // Red
  CAREGIVER: 'primary', // Blue
  SUPPORTER: 'success'  // Green
};

<Chip
  label={role}
  color={roleColors[role]}
  size="small"
  icon={<PersonIcon />}
/>
```

**LoadingSpinner Component:**
```jsx
// shared/components/LoadingSpinner.jsx
<Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
  <CircularProgress />
</Box>
```

**ErrorBoundary Component:**
```jsx
// shared/components/ErrorBoundary.jsx
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box p={4} textAlign="center">
          <Typography variant="h5" color="error" gutterBottom>
            Something went wrong
          </Typography>
          <Typography color="textSecondary">
            Please refresh the page or contact support if the problem persists.
          </Typography>
          <Button onClick={() => window.location.reload()} sx={{ mt: 2 }}>
            Refresh Page
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}
```

### 7.4 Custom Hooks

**useAuth Hook:**
```javascript
// shared/hooks/useAuth.js
export const useAuth = () => {
  const { user, tokens } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logout = async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      await authApi.logout(refreshToken);
    }
    dispatch(clearAuth());
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  const isAuthenticated = !!tokens?.accessToken;
  const isPhoneVerified = user?.phoneVerified;
  const isSmsOptedIn = user?.smsOptIn;

  return {
    user,
    tokens,
    isAuthenticated,
    isPhoneVerified,
    isSmsOptedIn,
    logout
  };
};
```

**usePolling Hook:**
```javascript
// shared/hooks/usePolling.js
export const usePolling = (queryHook, interval = 15000) => {
  const [enabled, setEnabled] = useState(true);

  const result = queryHook(undefined, {
    pollingInterval: enabled ? interval : 0,
    skipPollingIfUnfocused: true
  });

  // Pause polling when tab hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      setEnabled(!document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return result;
};
```

---

## 8. Environment Configuration

### 8.1 Environment Variables

**.env.example:**
```bash
# API Configuration
REACT_APP_API_URL=http://localhost:3000/api

# Feature Flags
REACT_APP_ENABLE_NOTIFICATIONS=true
REACT_APP_POLLING_INTERVAL=15000

# Analytics (optional)
REACT_APP_GA_TRACKING_ID=

# Environment
NODE_ENV=development
```

**.env.production:**
```bash
REACT_APP_API_URL=https://api.elderly-support.com/api
REACT_APP_ENABLE_NOTIFICATIONS=true
REACT_APP_POLLING_INTERVAL=15000
NODE_ENV=production
```

### 8.2 Package.json

**Dependencies:**
```json
{
  "name": "elderly-support-frontend",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "@mui/material": "^5.14.0",
    "@mui/icons-material": "^5.14.0",
    "@emotion/react": "^11.11.0",
    "@emotion/styled": "^11.11.0",
    "@reduxjs/toolkit": "^1.9.7",
    "react-redux": "^8.1.3",
    "axios": "^1.6.0",
    "date-fns": "^2.30.0",
    "recharts": "^2.10.0"
  },
  "devDependencies": {
    "@testing-library/react": "^13.4.0",
    "@testing-library/jest-dom": "^5.17.0",
    "@testing-library/user-event": "^13.5.0",
    "eslint": "^8.52.0",
    "prettier": "^3.0.3"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject",
    "lint": "eslint src/**/*.{js,jsx}",
    "format": "prettier --write src/**/*.{js,jsx,json,css}"
  }
}
```

---

## 9. Implementation Checklist

### Phase 1: Project Setup & Authentication
- [ ] Create React app with Create React App
- [ ] Install dependencies (MUI, Redux Toolkit, React Router)
- [ ] Set up Redux store with RTK Query
- [ ] Configure MUI theme
- [ ] Implement authentication pages (login, signup, verify, opt-in)
- [ ] Build auth slice and API endpoints
- [ ] Create ProtectedRoute component
- [ ] Test complete auth flow

### Phase 2: Layout & Navigation
- [ ] Build AppLayout component
- [ ] Create Sidebar navigation
- [ ] Implement Header with user menu
- [ ] Set up React Router with protected routes
- [ ] Add ErrorBoundary
- [ ] Test navigation flow

### Phase 3: Family Management
- [ ] Build FamiliesListPage with grid
- [ ] Create FamilyDetailsPage with tabs
- [ ] Implement all family dialogs (create, add member, add elderly)
- [ ] Build families slice and API endpoints
- [ ] Add role-based UI rendering
- [ ] Test family CRUD operations

### Phase 4: Emergency Alerts
- [ ] Build AlertsDashboardPage
- [ ] Implement ActiveAlertCard with countdown
- [ ] Create AlertHistoryTimeline
- [ ] Add polling logic (15 seconds)
- [ ] Implement sound notifications
- [ ] Add browser notification support
- [ ] Build alerts slice and API endpoints
- [ ] Test alert triggering and acknowledgment

### Phase 5: Visit Planning
- [ ] Build VisitsCalendarPage with calendar/list views
- [ ] Create FairAllocationPanel
- [ ] Implement VisitSlotCard and dialogs
- [ ] Build VisitHistoryChart
- [ ] Add visits slice and API endpoints
- [ ] Test slot creation, assignment, completion

### Phase 6: Event Planning
- [ ] Build EventsListPage
- [ ] Create EventDetailsPage with 4 tabs
- [ ] Implement RSVP system
- [ ] Build food coordination with 6 categories
- [ ] Create expense tracking system
- [ ] Implement payment optimization display
- [ ] Add events slice and API endpoints
- [ ] Test full event workflow

### Phase 7: Testing & Polish
- [ ] Write unit tests for key components
- [ ] Write integration tests for auth flow
- [ ] Test on mobile devices (responsive design)
- [ ] Add loading states everywhere
- [ ] Improve error handling and messages
- [ ] Add accessibility (ARIA labels, keyboard nav)
- [ ] Optimize performance (code splitting, lazy loading)
- [ ] Browser compatibility testing

### Phase 8: Deployment
- [ ] Create production build
- [ ] Set up hosting (S3 + CloudFront or Vercel)
- [ ] Configure environment variables for production
- [ ] Set up CI/CD pipeline
- [ ] Monitor for errors (Sentry integration)
- [ ] Document deployment process

---

## 10. Testing Strategy

### 10.1 Unit Testing

**Component Testing:**
- Test each component in isolation
- Mock RTK Query hooks
- Test user interactions (clicks, form inputs)
- Test conditional rendering based on role/state

Example:
```javascript
// features/families/components/__tests__/FamilyCard.test.jsx
describe('FamilyCard', () => {
  it('displays family name and member count', () => {
    const family = {
      id: 1,
      name: 'Test Family',
      memberCount: 3,
      elderlyCount: 2,
      role: 'ADMIN'
    };

    render(<FamilyCard family={family} />);

    expect(screen.getByText('Test Family')).toBeInTheDocument();
    expect(screen.getByText(/3 members/i)).toBeInTheDocument();
  });

  it('shows ADMIN badge for admin users', () => {
    const family = { ...mockFamily, role: 'ADMIN' };

    render(<FamilyCard family={family} />);

    expect(screen.getByText('ADMIN')).toBeInTheDocument();
  });
});
```

### 10.2 Integration Testing

**Feature Flow Testing:**
- Test complete user workflows
- Mock API responses
- Test navigation between pages
- Test state updates after API calls

Example:
```javascript
// features/auth/__tests__/auth-flow.test.jsx
describe('Authentication Flow', () => {
  it('completes signup to dashboard flow', async () => {
    render(<App />);

    // Navigate to signup
    userEvent.click(screen.getByText('Sign Up'));

    // Fill signup form
    userEvent.type(screen.getByLabelText('Name'), 'Test User');
    userEvent.type(screen.getByLabelText('Email'), 'test@example.com');
    userEvent.type(screen.getByLabelText('Phone'), '+14155551234');
    userEvent.type(screen.getByLabelText('Password'), 'password123');

    // Submit
    userEvent.click(screen.getByText('Create Account'));

    // Should redirect to phone verification
    await waitFor(() => {
      expect(screen.getByText(/verify your phone/i)).toBeInTheDocument();
    });
  });
});
```

### 10.3 E2E Testing (Optional)

**Cypress Tests:**
- Test critical paths end-to-end
- Test with real API (staging environment)
- Test error scenarios
- Test responsive behavior

Example:
```javascript
// cypress/e2e/alerts.cy.js
describe('Emergency Alerts', () => {
  beforeEach(() => {
    cy.login('test@example.com', 'password');
  });

  it('triggers and acknowledges alert', () => {
    cy.visit('/alerts');
    cy.contains('Trigger Alert').click();

    cy.get('[data-testid=elderly-selector]').select('Tacaco Kiramoto');
    cy.get('[data-testid=alert-type]').select('FALL');
    cy.get('[data-testid=message]').type('Test alert');
    cy.contains('Trigger Emergency Alert').click();

    // Confirm
    cy.contains('Trigger Alert').click();

    // Should see active alert
    cy.contains('Fall Detected').should('be.visible');
    cy.contains('Acknowledge Alert').click();

    // Should show acknowledged state
    cy.contains('Acknowledged by').should('be.visible');
  });
});
```

---

## 11. Performance Optimization

### 11.1 Code Splitting

**Route-Based Splitting:**
```javascript
// app/router.js
import { lazy, Suspense } from 'react';

const FamiliesListPage = lazy(() => import('../features/families/pages/FamiliesListPage'));
const AlertsDashboardPage = lazy(() => import('../features/alerts/pages/AlertsDashboardPage'));

<Route
  path="/families"
  element={
    <Suspense fallback={<LoadingSpinner />}>
      <FamiliesListPage />
    </Suspense>
  }
/>
```

### 11.2 Caching Strategy

**RTK Query Cache Configuration:**
```javascript
// app/store.js
export const familiesApi = createApi({
  reducerPath: 'familiesApi',
  baseQuery,
  tagTypes: ['Family', 'Families'],
  keepUnusedDataFor: 300,  // Cache for 5 minutes
  refetchOnMountOrArgChange: 600  // Refetch if data older than 10 minutes
});
```

### 11.3 Rendering Optimization

**Memoization:**
```javascript
// Use React.memo for expensive components
const ExpensiveComponent = React.memo(({ data }) => {
  // Component logic
});

// Use useMemo for expensive calculations
const sortedMembers = useMemo(() => {
  return members.sort((a, b) => a.name.localeCompare(b.name));
}, [members]);

// Use useCallback for event handlers passed to children
const handleClick = useCallback(() => {
  // Handler logic
}, [dependencies]);
```

---

## 12. Security Considerations

### 12.1 Token Security

- Access tokens stored in memory only (Redux state)
- Refresh tokens in localStorage (httpOnly cookies would be better but requires backend changes)
- Tokens cleared on logout
- Automatic token refresh on 401 responses
- No sensitive data in localStorage/sessionStorage

### 12.2 XSS Prevention

- React automatically escapes content (dangerouslySetInnerHTML avoided)
- User input validated before submission
- API responses sanitized before display
- CSP headers configured (in deployment)

### 12.3 CSRF Protection

- API uses JWT bearer tokens (not cookies)
- CORS properly configured on backend
- No state-changing GET requests

### 12.4 Input Validation

- Client-side validation for UX
- Server-side validation is source of truth
- Email/phone format validation
- Password strength requirements
- Sanitize user input before API submission

---

## 13. Accessibility (a11y)

### 13.1 ARIA Labels

- All interactive elements have accessible names
- Form inputs have associated labels
- Buttons have descriptive labels
- Dialog roles properly set

### 13.2 Keyboard Navigation

- All features accessible via keyboard
- Tab order follows visual flow
- Focus indicators visible
- Escape closes dialogs

### 13.3 Screen Reader Support

- Semantic HTML elements used
- ARIA live regions for dynamic content (alerts)
- Alternative text for icons
- Proper heading hierarchy

### 13.4 Color Contrast

- WCAG AA compliance (4.5:1 for normal text)
- Don't rely on color alone for information
- High contrast mode support

---

## 14. Future Enhancements

### Phase 2 Features (Post-MVP):

1. **Real-Time Updates**
   - WebSocket integration for instant alert notifications
   - Live RSVP updates on event pages
   - Real-time visit slot changes

2. **Enhanced Elderly Profiles**
   - Medical history tracking
   - Medication reminders
   - Doctor appointments calendar
   - Emergency contacts

3. **Advanced Visit Features**
   - Recurring visit schedules
   - Visit templates
   - Visit notes and photos
   - GPS check-in verification

4. **Event Enhancements**
   - Receipt photo uploads
   - Payment integration (Venmo, PayPal links)
   - Event photo gallery
   - Invitation emails/SMS

5. **Analytics & Insights**
   - Visit frequency trends
   - Alert response times
   - Family engagement metrics
   - Cost analysis for events

6. **Mobile App**
   - React Native version
   - Push notifications
   - Offline support
   - Camera integration for receipts

---

## 15. Success Criteria

### Functional Requirements

✅ Users can complete signup → verification → opt-in flow
✅ Users can create families and add members with roles
✅ Users can add elderly profiles to families
✅ Users can trigger emergency alerts that reach all family members
✅ Alerts auto-poll every 15 seconds
✅ Alert acknowledgment stops voice escalation
✅ Users can create visit slots with fair allocation recommendations
✅ Users can volunteer for or be assigned to visits
✅ Users can create events with RSVP tracking
✅ Food coordination works across 6 categories
✅ Expense tracking calculates per-person shares
✅ Payment optimization minimizes transactions
✅ Role-based permissions enforced in UI

### Non-Functional Requirements

✅ Page load time < 3 seconds
✅ API response time < 500ms (p95)
✅ Mobile responsive (works on iPhone, Android)
✅ WCAG AA accessibility compliance
✅ Browser support: Chrome, Firefox, Safari, Edge (latest 2 versions)
✅ Zero XSS vulnerabilities
✅ Secure token management

### User Experience

✅ Intuitive navigation (users find features without training)
✅ Clear error messages guide users to resolution
✅ Loading states prevent confusion
✅ Confirmations prevent accidental destructive actions
✅ Transparent algorithm explanations build trust

---

## Appendix A: API Integration Reference

Complete API endpoints with request/response examples documented in:
`/Users/akiramoto/Documents/Github/elderly-support-system/API_INTEGRATION_GUIDE.md`

---

## Appendix B: Database Schema

Complete schema with relationships documented in:
`/Users/akiramoto/Documents/Github/elderly-support-system/backend/database/migrations/001_initial_schema.sql`

---

## Appendix C: Design Mockups

Wireframes and mockups to be created in Figma (future):
- Login/Signup flow
- Family management screens
- Alert dashboard
- Visit calendar
- Event details page

---

**End of Specification**

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-03-12 | Alberto Kiramoto, Claude Sonnet 4.5 | Initial comprehensive design specification |

---

## Approval

This specification has been reviewed and approved for implementation.

**Approved by:** Alberto Kiramoto
**Date:** 2026-03-12
**Status:** Ready for Implementation
