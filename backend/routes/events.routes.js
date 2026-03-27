const express = require('express');
const { authenticateToken } = require('../middleware/auth.middleware');
const dbManager = require('../config/database');

const router = express.Router();

// Get all events for user's families
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { familyGroupId, status, startDate, endDate } = req.query;
    const db = dbManager.getConnection();

    // Get user's family groups
    const familyGroups = db.prepare(`
      SELECT DISTINCT family_group_id
      FROM family_members
      WHERE user_id = ?
    `).all(req.user.userId);

    if (familyGroups.length === 0) {
      return res.json({ success: true, events: [] });
    }

    const familyGroupIds = familyGroups.map(fg => fg.family_group_id);

    // Build query
    let query = `
      SELECT
        e.*,
        el.name as elderlyName,
        u.name as createdByName,
        (SELECT COUNT(*) FROM event_rsvps WHERE event_id = e.id AND status = 'ATTENDING') as attendingCount,
        (SELECT status FROM event_rsvps WHERE event_id = e.id AND user_id = ?) as userRsvpStatus
      FROM events e
      JOIN elderly el ON e.elderly_id = el.id
      JOIN users u ON e.created_by = u.id
      WHERE el.family_group_id IN (${familyGroupIds.map(() => '?').join(',')})
    `;

    const params = [req.user.userId, ...familyGroupIds];

    if (familyGroupId) {
      query += ' AND el.family_group_id = ?';
      params.push(familyGroupId);
    }

    if (status) {
      query += ' AND e.status = ?';
      params.push(status);
    }

    if (startDate) {
      query += ' AND e.event_date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND e.event_date <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY e.event_date ASC';

    const events = db.prepare(query).all(...params);

    res.json({ success: true, events });
  } catch (error) {
    next(error);
  }
});

// Get event details
router.get('/:eventId', authenticateToken, async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const db = dbManager.getConnection();

    // Verify user has access to this event
    const event = db.prepare(`
      SELECT
        e.*,
        el.name as elderlyName,
        el.family_group_id,
        u.name as createdByName
      FROM events e
      JOIN elderly el ON e.elderly_id = el.id
      JOIN users u ON e.created_by = u.id
      JOIN family_members fm ON el.family_group_id = fm.family_group_id
      WHERE e.id = ? AND fm.user_id = ?
    `).get(eventId, req.user.userId);

    if (!event) {
      return res.status(403).json({
        success: false,
        error: 'You do not have access to this event'
      });
    }

    // Get RSVPs
    const rsvps = db.prepare(`
      SELECT
        er.*,
        u.name as userName
      FROM event_rsvps er
      JOIN users u ON er.user_id = u.id
      WHERE er.event_id = ?
      ORDER BY er.rsvp_at DESC
    `).all(eventId);

    res.json({ success: true, event: { ...event, rsvps } });
  } catch (error) {
    next(error);
  }
});

// Create event
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { elderlyId, title, description, eventDate, eventTime, location, totalBudget } = req.body;
    const db = dbManager.getConnection();

    // Verify user has access to this elderly profile
    const elderly = db.prepare(`
      SELECT e.*, e.family_group_id
      FROM elderly e
      JOIN family_members fm ON e.family_group_id = fm.family_group_id
      WHERE e.id = ? AND fm.user_id = ?
    `).get(elderlyId, req.user.userId);

    if (!elderly) {
      return res.status(403).json({
        success: false,
        error: 'You do not have access to this elderly profile'
      });
    }

    // Create event
    const result = db.prepare(`
      INSERT INTO events (elderly_id, title, description, event_date, event_time, location, total_budget, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(elderlyId, title, description, eventDate, eventTime, location, totalBudget || 0, req.user.userId);

    const event = db.prepare(`
      SELECT
        e.*,
        el.name as elderlyName,
        u.name as createdByName
      FROM events e
      JOIN elderly el ON e.elderly_id = el.id
      JOIN users u ON e.created_by = u.id
      WHERE e.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({ success: true, event });
  } catch (error) {
    next(error);
  }
});

// Update RSVP
router.post('/:eventId/rsvp', authenticateToken, async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { status } = req.body;
    const db = dbManager.getConnection();

    // Verify user has access to this event
    const event = db.prepare(`
      SELECT e.*
      FROM events e
      JOIN elderly el ON e.elderly_id = el.id
      JOIN family_members fm ON el.family_group_id = fm.family_group_id
      WHERE e.id = ? AND fm.user_id = ?
    `).get(eventId, req.user.userId);

    if (!event) {
      return res.status(403).json({
        success: false,
        error: 'You do not have access to this event'
      });
    }

    // Validate RSVP status
    const validStatuses = ['ATTENDING', 'NOT_ATTENDING', 'MAYBE'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid RSVP status'
      });
    }

    // Upsert RSVP
    db.prepare(`
      INSERT INTO event_rsvps (event_id, user_id, status)
      VALUES (?, ?, ?)
      ON CONFLICT(event_id, user_id)
      DO UPDATE SET status = ?, rsvp_at = CURRENT_TIMESTAMP
    `).run(eventId, req.user.userId, status, status);

    const rsvp = db.prepare(`
      SELECT
        er.*,
        u.name as userName
      FROM event_rsvps er
      JOIN users u ON er.user_id = u.id
      WHERE er.event_id = ? AND er.user_id = ?
    `).get(eventId, req.user.userId);

    res.json({ success: true, rsvp });
  } catch (error) {
    next(error);
  }
});

// Cancel event
router.post('/:eventId/cancel', authenticateToken, async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const db = dbManager.getConnection();

    // Verify user has access (either creator or admin)
    const event = db.prepare(`
      SELECT e.*, fm.role
      FROM events e
      JOIN elderly el ON e.elderly_id = el.id
      JOIN family_members fm ON el.family_group_id = fm.family_group_id
      WHERE e.id = ? AND fm.user_id = ?
    `).get(eventId, req.user.userId);

    if (!event) {
      return res.status(403).json({
        success: false,
        error: 'You do not have access to this event'
      });
    }

    if (event.created_by !== req.user.userId && event.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'Only the event creator or family admin can cancel events'
      });
    }

    if (event.status === 'COMPLETED') {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel a completed event'
      });
    }

    // Cancel event
    db.prepare(`
      UPDATE events
      SET status = 'CANCELLED', updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(eventId);

    const updatedEvent = db.prepare(`
      SELECT
        e.*,
        el.name as elderlyName,
        u.name as createdByName
      FROM events e
      JOIN elderly el ON e.elderly_id = el.id
      JOIN users u ON e.created_by = u.id
      WHERE e.id = ?
    `).get(eventId);

    res.json({ success: true, event: updatedEvent });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
