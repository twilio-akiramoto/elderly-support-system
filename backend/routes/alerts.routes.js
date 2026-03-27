const express = require('express');
const emergencyAlertService = require('../services/communication/emergency-alert-service');
const { authenticateToken, requirePhoneVerified, requireSmsOptIn } = require('../middleware/auth.middleware');
const dbManager = require('../config/database');

const router = express.Router();

// Intent: Emergency alert endpoints
// Critical for family coordination during emergencies

// Trigger emergency alert
router.post('/trigger', authenticateToken, requirePhoneVerified, async (req, res, next) => {
  try {
    const { elderlyId, alertType, severity, message } = req.body;

    // Verify user has access to this elderly profile
    const db = dbManager.getConnection();
    const access = db.prepare(`
      SELECT 1
      FROM elderly e
      JOIN family_members fm ON e.family_group_id = fm.family_group_id
      WHERE e.id = ? AND fm.user_id = ?
    `).get(elderlyId, req.user.userId);

    if (!access) {
      return res.status(403).json({
        success: false,
        error: 'You do not have access to this elderly profile'
      });
    }

    const result = await emergencyAlertService.triggerAlert({
      elderlyId,
      alertType,
      severity: severity || 'EMERGENCY',
      message,
      triggeredBy: req.user.userId
    });

    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    next(error);
  }
});

// Acknowledge alert
router.post('/:alertId/acknowledge', authenticateToken, async (req, res, next) => {
  try {
    const { alertId } = req.params;

    const result = await emergencyAlertService.acknowledgeAlert(
      parseInt(alertId),
      req.user.userId
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Resolve alert
router.post('/:alertId/resolve', authenticateToken, async (req, res, next) => {
  try {
    const { alertId } = req.params;

    const result = await emergencyAlertService.resolveAlert(
      parseInt(alertId),
      req.user.userId
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get active alerts for family
router.get('/active', authenticateToken, async (req, res, next) => {
  try {
    // Get user's family groups
    const db = dbManager.getConnection();
    const familyGroups = db.prepare(`
      SELECT DISTINCT family_group_id
      FROM family_members
      WHERE user_id = ?
    `).all(req.user.userId);

    if (familyGroups.length === 0) {
      return res.json({ success: true, alerts: [] });
    }

    // Get active alerts for all family groups
    const allAlerts = [];
    for (const group of familyGroups) {
      const alerts = await emergencyAlertService.getActiveAlerts(group.family_group_id);
      allAlerts.push(...alerts);
    }

    res.json({
      success: true,
      alerts: allAlerts
    });
  } catch (error) {
    next(error);
  }
});

// Get alert history for elderly
// Get all alert history for user's families
router.get('/history', authenticateToken, async (req, res, next) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 100;
    const db = dbManager.getConnection();

    // Get all elderly IDs the user has access to
    const elderlyIds = db.prepare(`
      SELECT DISTINCT e.id
      FROM elderly e
      JOIN family_members fm ON e.family_group_id = fm.family_group_id
      WHERE fm.user_id = ?
    `).all(req.user.userId).map(row => row.id);

    if (elderlyIds.length === 0) {
      return res.json({
        success: true,
        alerts: []
      });
    }

    // Get all alerts for these elderly
    const alerts = db.prepare(`
      SELECT
        ea.*,
        e.name as elderlyName,
        ack_user.name as acknowledgedByName,
        (SELECT COUNT(*) FROM alert_notifications WHERE alert_id = ea.id) as notificationCount
      FROM emergency_alerts ea
      JOIN elderly e ON ea.elderly_id = e.id
      LEFT JOIN users ack_user ON ea.acknowledged_by = ack_user.id
      WHERE ea.elderly_id IN (${elderlyIds.map(() => '?').join(',')})
      ORDER BY ea.triggered_at DESC
      LIMIT ?
    `).all(...elderlyIds, limit);

    res.json({
      success: true,
      alerts
    });
  } catch (error) {
    next(error);
  }
});

router.get('/history/:elderlyId', authenticateToken, async (req, res, next) => {
  try {
    const { elderlyId } = req.params;
    const limit = req.query.limit ? parseInt(req.query.limit) : 50;

    // Verify user has access
    const db = dbManager.getConnection();
    const access = db.prepare(`
      SELECT 1
      FROM elderly e
      JOIN family_members fm ON e.family_group_id = fm.family_group_id
      WHERE e.id = ? AND fm.user_id = ?
    `).get(elderlyId, req.user.userId);

    if (!access) {
      return res.status(403).json({
        success: false,
        error: 'You do not have access to this elderly profile'
      });
    }

    const history = await emergencyAlertService.getAlertHistory(parseInt(elderlyId), limit);

    res.json({
      success: true,
      alerts: history
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
