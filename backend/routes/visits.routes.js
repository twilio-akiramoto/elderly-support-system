const express = require('express');
const { authenticateToken } = require('../middleware/auth.middleware');
const dbManager = require('../config/database');

const router = express.Router();

// Get all visits for user's families
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { elderlyId, status, startDate, endDate } = req.query;
    const db = dbManager.getConnection();

    // Get user's family groups
    const familyGroups = db.prepare(`
      SELECT DISTINCT family_group_id
      FROM family_members
      WHERE user_id = ?
    `).all(req.user.userId);

    if (familyGroups.length === 0) {
      return res.json({ success: true, visits: [] });
    }

    const familyGroupIds = familyGroups.map(fg => fg.family_group_id);

    // Build query
    let query = `
      SELECT
        v.*,
        e.name as elderlyName,
        u.name as assignedToName,
        creator.name as createdByName
      FROM visits v
      JOIN elderly e ON v.elderly_id = e.id
      LEFT JOIN users u ON v.assigned_to = u.id
      JOIN users creator ON v.created_by = creator.id
      WHERE v.family_group_id IN (${familyGroupIds.map(() => '?').join(',')})
    `;

    const params = [...familyGroupIds];

    if (elderlyId) {
      query += ' AND v.elderly_id = ?';
      params.push(elderlyId);
    }

    if (status) {
      query += ' AND v.status = ?';
      params.push(status);
    }

    if (startDate) {
      query += ' AND v.scheduled_date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND v.scheduled_date <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY v.scheduled_date ASC';

    const visits = db.prepare(query).all(...params);

    res.json({ success: true, visits });
  } catch (error) {
    next(error);
  }
});

// Create visit slot
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { elderlyId, scheduledDate, notes } = req.body;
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

    // Create visit
    const result = db.prepare(`
      INSERT INTO visits (elderly_id, family_group_id, scheduled_date, notes, created_by)
      VALUES (?, ?, ?, ?, ?)
    `).run(elderlyId, elderly.family_group_id, scheduledDate, notes, req.user.userId);

    const visit = db.prepare(`
      SELECT
        v.*,
        e.name as elderlyName,
        creator.name as createdByName
      FROM visits v
      JOIN elderly e ON v.elderly_id = e.id
      JOIN users creator ON v.created_by = creator.id
      WHERE v.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({ success: true, visit });
  } catch (error) {
    next(error);
  }
});

// Volunteer for visit
router.post('/:visitId/volunteer', authenticateToken, async (req, res, next) => {
  try {
    const { visitId } = req.params;
    const db = dbManager.getConnection();

    // Verify user has access to this visit
    const visit = db.prepare(`
      SELECT v.*
      FROM visits v
      JOIN family_members fm ON v.family_group_id = fm.family_group_id
      WHERE v.id = ? AND fm.user_id = ?
    `).get(visitId, req.user.userId);

    if (!visit) {
      return res.status(403).json({
        success: false,
        error: 'You do not have access to this visit'
      });
    }

    if (visit.status !== 'OPEN') {
      return res.status(400).json({
        success: false,
        error: 'This visit is not available'
      });
    }

    // Assign visit
    db.prepare(`
      UPDATE visits
      SET assigned_to = ?, status = 'ASSIGNED', updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(req.user.userId, visitId);

    const updatedVisit = db.prepare(`
      SELECT
        v.*,
        e.name as elderlyName,
        u.name as assignedToName
      FROM visits v
      JOIN elderly e ON v.elderly_id = e.id
      LEFT JOIN users u ON v.assigned_to = u.id
      WHERE v.id = ?
    `).get(visitId);

    res.json({ success: true, visit: updatedVisit });
  } catch (error) {
    next(error);
  }
});

// Complete visit
router.post('/:visitId/complete', authenticateToken, async (req, res, next) => {
  try {
    const { visitId } = req.params;
    const { notes } = req.body;
    const db = dbManager.getConnection();

    // Verify user is assigned to this visit
    const visit = db.prepare(`
      SELECT v.*
      FROM visits v
      WHERE v.id = ? AND v.assigned_to = ?
    `).get(visitId, req.user.userId);

    if (!visit) {
      return res.status(403).json({
        success: false,
        error: 'You are not assigned to this visit'
      });
    }

    if (visit.status === 'COMPLETED') {
      return res.status(400).json({
        success: false,
        error: 'This visit is already completed'
      });
    }

    // Complete visit
    db.prepare(`
      UPDATE visits
      SET status = 'COMPLETED', completed_at = CURRENT_TIMESTAMP, completion_notes = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(notes, visitId);

    const updatedVisit = db.prepare(`
      SELECT
        v.*,
        e.name as elderlyName,
        u.name as assignedToName
      FROM visits v
      JOIN elderly e ON v.elderly_id = e.id
      LEFT JOIN users u ON v.assigned_to = u.id
      WHERE v.id = ?
    `).get(visitId);

    res.json({ success: true, visit: updatedVisit });
  } catch (error) {
    next(error);
  }
});

// Update visit details
router.patch('/:visitId', authenticateToken, async (req, res, next) => {
  try {
    const { visitId } = req.params;
    const { scheduledDate, notes } = req.body;
    const db = dbManager.getConnection();

    // Verify user has access to this visit
    const visit = db.prepare(`
      SELECT v.*
      FROM visits v
      JOIN family_members fm ON v.family_group_id = fm.family_group_id
      WHERE v.id = ? AND fm.user_id = ?
    `).get(visitId, req.user.userId);

    if (!visit) {
      return res.status(403).json({
        success: false,
        error: 'You do not have access to this visit'
      });
    }

    if (visit.status === 'COMPLETED' || visit.status === 'CANCELLED') {
      return res.status(400).json({
        success: false,
        error: `Cannot edit ${visit.status.toLowerCase()} visits`
      });
    }

    // Build update query dynamically
    const updateFields = [];
    const params = [];

    if (scheduledDate !== undefined) {
      updateFields.push('scheduled_date = ?');
      params.push(scheduledDate);
    }

    if (notes !== undefined) {
      updateFields.push('notes = ?');
      params.push(notes);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    params.push(visitId);

    // Update visit
    db.prepare(`
      UPDATE visits
      SET ${updateFields.join(', ')}
      WHERE id = ?
    `).run(...params);

    const updatedVisit = db.prepare(`
      SELECT
        v.*,
        e.name as elderlyName,
        u.name as assignedToName,
        creator.name as createdByName
      FROM visits v
      JOIN elderly e ON v.elderly_id = e.id
      LEFT JOIN users u ON v.assigned_to = u.id
      JOIN users creator ON v.created_by = creator.id
      WHERE v.id = ?
    `).get(visitId);

    res.json({ success: true, visit: updatedVisit });
  } catch (error) {
    next(error);
  }
});

// Cancel visit
router.post('/:visitId/cancel', authenticateToken, async (req, res, next) => {
  try {
    const { visitId } = req.params;
    const db = dbManager.getConnection();

    // Verify user has access (either creator or assigned)
    const visit = db.prepare(`
      SELECT v.*
      FROM visits v
      JOIN family_members fm ON v.family_group_id = fm.family_group_id
      WHERE v.id = ? AND fm.user_id = ?
    `).get(visitId, req.user.userId);

    if (!visit) {
      return res.status(403).json({
        success: false,
        error: 'You do not have access to this visit'
      });
    }

    if (visit.status === 'COMPLETED') {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel a completed visit'
      });
    }

    // Cancel visit
    db.prepare(`
      UPDATE visits
      SET status = 'CANCELLED', updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(visitId);

    const updatedVisit = db.prepare(`
      SELECT
        v.*,
        e.name as elderlyName,
        u.name as assignedToName
      FROM visits v
      JOIN elderly e ON v.elderly_id = e.id
      LEFT JOIN users u ON v.assigned_to = u.id
      WHERE v.id = ?
    `).get(visitId);

    res.json({ success: true, visit: updatedVisit });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
