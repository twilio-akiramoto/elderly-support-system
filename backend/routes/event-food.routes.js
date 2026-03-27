const express = require('express');
const { authenticateToken } = require('../middleware/auth.middleware');
const dbManager = require('../config/database');

const router = express.Router();

// Get food items for an event
router.get('/:eventId/food', authenticateToken, async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const db = dbManager.getConnection();

    // Verify user has access to this event
    const event = db.prepare(`
      SELECT e.id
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

    // Get food items with assigned user info
    const foodItems = db.prepare(`
      SELECT
        fi.*,
        u.name as assignedToName
      FROM event_food_items fi
      LEFT JOIN users u ON fi.assigned_to = u.id
      WHERE fi.event_id = ?
      ORDER BY fi.category, fi.item_name
    `).all(eventId);

    res.json({ success: true, foodItems });
  } catch (error) {
    next(error);
  }
});

// Add food item (any member can add)
router.post('/:eventId/food', authenticateToken, async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { category, itemName, quantity, notes } = req.body;
    const db = dbManager.getConnection();

    // Verify user has access to this event
    const event = db.prepare(`
      SELECT e.id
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

    // Validate category
    const validCategories = ['drinks', 'sides', 'mains', 'decorations', 'dessert', 'plasticware'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid category'
      });
    }

    // Create food item
    const result = db.prepare(`
      INSERT INTO event_food_items (event_id, category, item_name, quantity, notes)
      VALUES (?, ?, ?, ?, ?)
    `).run(eventId, category, itemName, quantity || null, notes || null);

    const foodItem = db.prepare(`
      SELECT * FROM event_food_items WHERE id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({ success: true, foodItem });
  } catch (error) {
    next(error);
  }
});

// Assign food item to user (claim it)
router.post('/:eventId/food/:foodItemId/assign', authenticateToken, async (req, res, next) => {
  try {
    const { eventId, foodItemId } = req.params;
    const db = dbManager.getConnection();

    // Verify user has access to this event
    const event = db.prepare(`
      SELECT e.id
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

    // Get food item
    const foodItem = db.prepare(`
      SELECT * FROM event_food_items WHERE id = ? AND event_id = ?
    `).get(foodItemId, eventId);

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        error: 'Food item not found'
      });
    }

    // Assign to user
    db.prepare(`
      UPDATE event_food_items
      SET assigned_to = ?, status = 'ASSIGNED', assigned_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(req.user.userId, foodItemId);

    const updatedItem = db.prepare(`
      SELECT
        fi.*,
        u.name as assignedToName
      FROM event_food_items fi
      LEFT JOIN users u ON fi.assigned_to = u.id
      WHERE fi.id = ?
    `).get(foodItemId);

    res.json({ success: true, foodItem: updatedItem });
  } catch (error) {
    next(error);
  }
});

// Confirm food item (user confirms they have it)
router.post('/:eventId/food/:foodItemId/confirm', authenticateToken, async (req, res, next) => {
  try {
    const { eventId, foodItemId } = req.params;
    const db = dbManager.getConnection();

    // Get food item and verify user is assigned
    const foodItem = db.prepare(`
      SELECT * FROM event_food_items WHERE id = ? AND event_id = ? AND assigned_to = ?
    `).get(foodItemId, eventId, req.user.userId);

    if (!foodItem) {
      return res.status(403).json({
        success: false,
        error: 'You are not assigned to this food item'
      });
    }

    // Confirm item
    db.prepare(`
      UPDATE event_food_items
      SET status = 'CONFIRMED', confirmed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(foodItemId);

    const updatedItem = db.prepare(`
      SELECT
        fi.*,
        u.name as assignedToName
      FROM event_food_items fi
      LEFT JOIN users u ON fi.assigned_to = u.id
      WHERE fi.id = ?
    `).get(foodItemId);

    res.json({ success: true, foodItem: updatedItem });
  } catch (error) {
    next(error);
  }
});

// Unassign food item (user can't bring it anymore)
router.post('/:eventId/food/:foodItemId/unassign', authenticateToken, async (req, res, next) => {
  try {
    const { eventId, foodItemId } = req.params;
    const db = dbManager.getConnection();

    // Get food item and verify user is assigned
    const foodItem = db.prepare(`
      SELECT * FROM event_food_items WHERE id = ? AND event_id = ? AND assigned_to = ?
    `).get(foodItemId, eventId, req.user.userId);

    if (!foodItem) {
      return res.status(403).json({
        success: false,
        error: 'You are not assigned to this food item'
      });
    }

    // Unassign item
    db.prepare(`
      UPDATE event_food_items
      SET assigned_to = NULL, status = 'NEEDED', assigned_at = NULL, confirmed_at = NULL
      WHERE id = ?
    `).run(foodItemId);

    const updatedItem = db.prepare(`
      SELECT * FROM event_food_items WHERE id = ?
    `).get(foodItemId);

    res.json({ success: true, foodItem: updatedItem });
  } catch (error) {
    next(error);
  }
});

// Delete food item (admin/creator only)
router.delete('/:eventId/food/:foodItemId', authenticateToken, async (req, res, next) => {
  try {
    const { eventId, foodItemId } = req.params;
    const db = dbManager.getConnection();

    // Verify user is admin or event creator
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
        error: 'Only the event creator or family admin can delete food items'
      });
    }

    // Delete food item
    db.prepare(`
      DELETE FROM event_food_items WHERE id = ? AND event_id = ?
    `).run(foodItemId, eventId);

    res.json({ success: true, message: 'Food item deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
