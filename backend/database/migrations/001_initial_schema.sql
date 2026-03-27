-- Elderly Support System - SQLite Schema
-- Purpose: Complete database schema for family coordination platform
-- Supports: Auth, Visits, Events, Alerts, Communication

-- ============================================================================
-- USERS & FAMILY MANAGEMENT
-- ============================================================================

-- Family member accounts
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  email_verified INTEGER DEFAULT 0,
  phone_verified INTEGER DEFAULT 0,
  sms_opt_in INTEGER DEFAULT 0,
  sms_opt_in_date TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);

-- JWT refresh tokens (for token rotation)
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  token TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);

-- Family groups (multiple families supported)
CREATE TABLE IF NOT EXISTS family_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  created_by INTEGER NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Family members (joins users to families)
CREATE TABLE IF NOT EXISTS family_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  family_group_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  role TEXT CHECK(role IN ('ADMIN', 'CAREGIVER', 'SUPPORTER')) DEFAULT 'SUPPORTER',
  relationship TEXT,
  joined_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (family_group_id) REFERENCES family_groups(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(family_group_id, user_id)
);

CREATE INDEX idx_family_members_family ON family_members(family_group_id);
CREATE INDEX idx_family_members_user ON family_members(user_id);

-- Elderly profiles
CREATE TABLE IF NOT EXISTS elderly (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  family_group_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  date_of_birth TEXT,
  phone TEXT,
  ios_device_token TEXT,
  timezone TEXT DEFAULT 'America/Los_Angeles',
  preferences TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (family_group_id) REFERENCES family_groups(id) ON DELETE CASCADE
);

CREATE INDEX idx_elderly_family ON elderly(family_group_id);

-- ============================================================================
-- EMERGENCY ALERTS (TIME-CRITICAL)
-- ============================================================================

-- Emergency alerts tracking
CREATE TABLE IF NOT EXISTS emergency_alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  elderly_id INTEGER NOT NULL,
  alert_type TEXT NOT NULL,
  severity TEXT CHECK(severity IN ('LOW', 'MEDIUM', 'HIGH', 'EMERGENCY')) DEFAULT 'MEDIUM',
  message TEXT NOT NULL,
  triggered_at TEXT DEFAULT CURRENT_TIMESTAMP,
  acknowledged INTEGER DEFAULT 0,
  acknowledged_by INTEGER,
  acknowledged_at TEXT,
  escalated_to_voice INTEGER DEFAULT 0,
  escalated_at TEXT,
  resolved INTEGER DEFAULT 0,
  resolved_at TEXT,
  FOREIGN KEY (elderly_id) REFERENCES elderly(id) ON DELETE CASCADE,
  FOREIGN KEY (acknowledged_by) REFERENCES users(id)
);

CREATE INDEX idx_alerts_elderly ON emergency_alerts(elderly_id);
CREATE INDEX idx_alerts_acknowledged ON emergency_alerts(acknowledged);
CREATE INDEX idx_alerts_triggered ON emergency_alerts(triggered_at);

-- Alert notification delivery tracking
CREATE TABLE IF NOT EXISTS alert_notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  alert_id INTEGER NOT NULL,
  recipient_id INTEGER NOT NULL,
  channel TEXT CHECK(channel IN ('SMS', 'VOICE', 'EMAIL', 'PUSH')) NOT NULL,
  status TEXT CHECK(status IN ('SENT', 'DELIVERED', 'FAILED', 'ACKNOWLEDGED')) DEFAULT 'SENT',
  twilio_sid TEXT,
  sent_at TEXT DEFAULT CURRENT_TIMESTAMP,
  delivered_at TEXT,
  failed_reason TEXT,
  FOREIGN KEY (alert_id) REFERENCES emergency_alerts(id) ON DELETE CASCADE,
  FOREIGN KEY (recipient_id) REFERENCES users(id)
);

CREATE INDEX idx_alert_notifications_alert ON alert_notifications(alert_id);
CREATE INDEX idx_alert_notifications_recipient ON alert_notifications(recipient_id);

-- ============================================================================
-- ELDERLY CONDITIONS (Health Status Tracking)
-- ============================================================================

CREATE TABLE IF NOT EXISTS elderly_conditions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  elderly_id INTEGER NOT NULL,
  condition_type TEXT CHECK(condition_type IN ('happy', 'moody', 'anxious', 'sick', 'confused')) NOT NULL,
  severity TEXT CHECK(severity IN ('LOW', 'MEDIUM', 'HIGH', 'EMERGENCY')) DEFAULT 'MEDIUM',
  notes TEXT,
  reported_by INTEGER NOT NULL,
  reported_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (elderly_id) REFERENCES elderly(id) ON DELETE CASCADE,
  FOREIGN KEY (reported_by) REFERENCES users(id)
);

CREATE INDEX idx_conditions_elderly ON elderly_conditions(elderly_id);
CREATE INDEX idx_conditions_reported ON elderly_conditions(reported_at);

-- ============================================================================
-- VISIT PLANNING (Fair Allocation)
-- ============================================================================

-- Weekend visit slots
CREATE TABLE IF NOT EXISTS visit_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  elderly_id INTEGER NOT NULL,
  slot_date TEXT NOT NULL,
  time_start TEXT NOT NULL,
  time_end TEXT NOT NULL,
  status TEXT CHECK(status IN ('OPEN', 'ASSIGNED', 'COMPLETED', 'CANCELLED')) DEFAULT 'OPEN',
  assigned_to INTEGER,
  assigned_at TEXT,
  completed_at TEXT,
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (elderly_id) REFERENCES elderly(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id)
);

CREATE INDEX idx_visit_slots_elderly ON visit_slots(elderly_id);
CREATE INDEX idx_visit_slots_date ON visit_slots(slot_date);
CREATE INDEX idx_visit_slots_assigned ON visit_slots(assigned_to);

-- ============================================================================
-- EVENT PLANNING (Gatherings & Coordination)
-- ============================================================================

-- Family gatherings
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  elderly_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  event_date TEXT NOT NULL,
  event_time TEXT,
  location TEXT,
  total_budget REAL DEFAULT 0,
  funds_collected REAL DEFAULT 0,
  status TEXT CHECK(status IN ('PLANNING', 'ACTIVE', 'COMPLETED', 'CANCELLED')) DEFAULT 'PLANNING',
  created_by INTEGER NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (elderly_id) REFERENCES elderly(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE INDEX idx_events_elderly ON events(elderly_id);
CREATE INDEX idx_events_date ON events(event_date);

-- Event RSVPs
CREATE TABLE IF NOT EXISTS event_rsvps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  status TEXT CHECK(status IN ('ATTENDING', 'NOT_ATTENDING', 'MAYBE')) DEFAULT 'MAYBE',
  guests_count INTEGER DEFAULT 0,
  rsvp_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE(event_id, user_id)
);

CREATE INDEX idx_event_rsvps_event ON event_rsvps(event_id);

-- Food coordination categories
CREATE TABLE IF NOT EXISTS event_food_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  category TEXT CHECK(category IN ('drinks', 'sides', 'mains', 'decorations', 'dessert', 'plasticware')) NOT NULL,
  item_name TEXT NOT NULL,
  quantity TEXT,
  assigned_to INTEGER,
  status TEXT CHECK(status IN ('NEEDED', 'ASSIGNED', 'CONFIRMED', 'DELIVERED')) DEFAULT 'NEEDED',
  assigned_at TEXT,
  confirmed_at TEXT,
  notes TEXT,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id)
);

CREATE INDEX idx_food_items_event ON event_food_items(event_id);

-- Expense tracking
CREATE TABLE IF NOT EXISTS event_expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  paid_by INTEGER NOT NULL,
  description TEXT NOT NULL,
  amount REAL NOT NULL,
  category TEXT,
  receipt_url TEXT,
  paid_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (paid_by) REFERENCES users(id)
);

CREATE INDEX idx_expenses_event ON event_expenses(event_id);
CREATE INDEX idx_expenses_paid_by ON event_expenses(paid_by);

-- Payment settlements (optimized to minimize transactions)
CREATE TABLE IF NOT EXISTS event_payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  from_user INTEGER NOT NULL,
  to_user INTEGER NOT NULL,
  amount REAL NOT NULL,
  status TEXT CHECK(status IN ('PENDING', 'COMPLETED', 'CANCELLED')) DEFAULT 'PENDING',
  payment_method TEXT,
  completed_at TEXT,
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (from_user) REFERENCES users(id),
  FOREIGN KEY (to_user) REFERENCES users(id)
);

CREATE INDEX idx_payments_event ON event_payments(event_id);
CREATE INDEX idx_payments_from ON event_payments(from_user);
CREATE INDEX idx_payments_to ON event_payments(to_user);

-- ============================================================================
-- DAILY ENGAGEMENT (iPhone App Content)
-- ============================================================================

-- Daily content delivered to elderly
CREATE TABLE IF NOT EXISTS daily_content (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  elderly_id INTEGER NOT NULL,
  content_date TEXT NOT NULL,
  quote_text TEXT NOT NULL,
  quote_author TEXT,
  image_url TEXT NOT NULL,
  delivery_status TEXT CHECK(delivery_status IN ('SCHEDULED', 'SENT', 'DELIVERED', 'FAILED')) DEFAULT 'SCHEDULED',
  delivered_at TEXT,
  viewed INTEGER DEFAULT 0,
  viewed_at TEXT,
  favorite INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (elderly_id) REFERENCES elderly(id) ON DELETE CASCADE,
  UNIQUE(elderly_id, content_date)
);

CREATE INDEX idx_daily_content_elderly ON daily_content(elderly_id);
CREATE INDEX idx_daily_content_date ON daily_content(content_date);

-- ============================================================================
-- COMMUNICATION (Messages & Calls)
-- ============================================================================

-- Group SMS messages
CREATE TABLE IF NOT EXISTS group_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  family_group_id INTEGER NOT NULL,
  sender_id INTEGER NOT NULL,
  message_text TEXT NOT NULL,
  sent_at TEXT DEFAULT CURRENT_TIMESTAMP,
  twilio_sid TEXT,
  FOREIGN KEY (family_group_id) REFERENCES family_groups(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id)
);

CREATE INDEX idx_group_messages_family ON group_messages(family_group_id);
CREATE INDEX idx_group_messages_sent ON group_messages(sent_at);

-- Conference calls
CREATE TABLE IF NOT EXISTS conference_calls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  family_group_id INTEGER NOT NULL,
  conference_name TEXT NOT NULL,
  conference_sid TEXT,
  dial_in_number TEXT NOT NULL,
  conference_pin TEXT,
  started_by INTEGER NOT NULL,
  started_at TEXT DEFAULT CURRENT_TIMESTAMP,
  ended_at TEXT,
  status TEXT CHECK(status IN ('ACTIVE', 'COMPLETED')) DEFAULT 'ACTIVE',
  FOREIGN KEY (family_group_id) REFERENCES family_groups(id) ON DELETE CASCADE,
  FOREIGN KEY (started_by) REFERENCES users(id)
);

CREATE INDEX idx_conference_calls_family ON conference_calls(family_group_id);

-- Conference call participants
CREATE TABLE IF NOT EXISTS conference_participants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conference_id INTEGER NOT NULL,
  user_id INTEGER,
  phone_number TEXT NOT NULL,
  joined_at TEXT,
  left_at TEXT,
  call_sid TEXT,
  FOREIGN KEY (conference_id) REFERENCES conference_calls(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_conference_participants_conf ON conference_participants(conference_id);

-- ============================================================================
-- SYSTEM & AUDIT
-- ============================================================================

-- Audit log for important actions
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id INTEGER,
  details TEXT,
  ip_address TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_audit_log_user ON audit_log(user_id);
CREATE INDEX idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_log_created ON audit_log(created_at);

-- Visit Planning System
-- Tracks scheduled visits to elderly relatives
CREATE TABLE visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  elderly_id INTEGER NOT NULL,
  family_group_id INTEGER NOT NULL,
  scheduled_date TEXT NOT NULL,
  status TEXT DEFAULT 'OPEN' CHECK(status IN ('OPEN', 'ASSIGNED', 'COMPLETED', 'CANCELLED')),
  assigned_to INTEGER,
  notes TEXT,
  completed_at TEXT,
  completion_notes TEXT,
  created_by INTEGER NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (elderly_id) REFERENCES elderly(id) ON DELETE CASCADE,
  FOREIGN KEY (family_group_id) REFERENCES family_groups(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE INDEX idx_visits_elderly ON visits(elderly_id);
CREATE INDEX idx_visits_family ON visits(family_group_id);
CREATE INDEX idx_visits_scheduled ON visits(scheduled_date);
CREATE INDEX idx_visits_status ON visits(status);
CREATE INDEX idx_visits_assigned ON visits(assigned_to);
