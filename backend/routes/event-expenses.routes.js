const express = require('express');
const { authenticateToken } = require('../middleware/auth.middleware');
const dbManager = require('../config/database');

const router = express.Router();

// Get expenses for an event
router.get('/:eventId/expenses', authenticateToken, async (req, res, next) => {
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

    // Get expenses with payer info
    const expenses = db.prepare(`
      SELECT
        ex.*,
        u.name as paidByName
      FROM event_expenses ex
      JOIN users u ON ex.paid_by = u.id
      WHERE ex.event_id = ?
      ORDER BY ex.paid_at DESC
    `).all(eventId);

    // Calculate totals
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Get attending count from RSVPs
    const attendingCount = db.prepare(`
      SELECT COUNT(*) as count
      FROM event_rsvps
      WHERE event_id = ? AND status = 'ATTENDING'
    `).get(eventId).count;

    const perPersonShare = attendingCount > 0 ? totalExpenses / attendingCount : 0;

    // Calculate member balances
    const attendees = db.prepare(`
      SELECT
        er.user_id,
        u.name as userName,
        COALESCE(SUM(ex.amount), 0) as totalPaid
      FROM event_rsvps er
      JOIN users u ON er.user_id = u.id
      LEFT JOIN event_expenses ex ON ex.event_id = er.event_id AND ex.paid_by = er.user_id
      WHERE er.event_id = ? AND er.status = 'ATTENDING'
      GROUP BY er.user_id, u.name
    `).all(eventId);

    const balances = attendees.map(attendee => ({
      userId: attendee.user_id,
      userName: attendee.userName,
      paid: attendee.totalPaid,
      share: perPersonShare,
      balance: attendee.totalPaid - perPersonShare
    }));

    res.json({
      success: true,
      expenses,
      summary: {
        totalExpenses,
        attendingCount,
        perPersonShare
      },
      balances
    });
  } catch (error) {
    next(error);
  }
});

// Add expense
router.post('/:eventId/expenses', authenticateToken, async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { description, amount, category, receiptUrl } = req.body;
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

    // Validate amount
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid amount'
      });
    }

    // Create expense
    const result = db.prepare(`
      INSERT INTO event_expenses (event_id, paid_by, description, amount, category, receipt_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(eventId, req.user.userId, description, amount, category || null, receiptUrl || null);

    const expense = db.prepare(`
      SELECT
        ex.*,
        u.name as paidByName
      FROM event_expenses ex
      JOIN users u ON ex.paid_by = u.id
      WHERE ex.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({ success: true, expense });
  } catch (error) {
    next(error);
  }
});

// Update expense (only by person who paid)
router.patch('/:eventId/expenses/:expenseId', authenticateToken, async (req, res, next) => {
  try {
    const { eventId, expenseId } = req.params;
    const { description, amount, category, receiptUrl } = req.body;
    const db = dbManager.getConnection();

    // Get expense and verify user paid for it
    const expense = db.prepare(`
      SELECT * FROM event_expenses
      WHERE id = ? AND event_id = ? AND paid_by = ?
    `).get(expenseId, eventId, req.user.userId);

    if (!expense) {
      return res.status(403).json({
        success: false,
        error: 'You can only edit expenses you paid for'
      });
    }

    // Validate amount if provided
    if (amount !== undefined && amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid amount'
      });
    }

    // Update expense
    db.prepare(`
      UPDATE event_expenses
      SET description = COALESCE(?, description),
          amount = COALESCE(?, amount),
          category = COALESCE(?, category),
          receipt_url = COALESCE(?, receipt_url)
      WHERE id = ?
    `).run(description, amount, category, receiptUrl, expenseId);

    const updatedExpense = db.prepare(`
      SELECT
        ex.*,
        u.name as paidByName
      FROM event_expenses ex
      JOIN users u ON ex.paid_by = u.id
      WHERE ex.id = ?
    `).get(expenseId);

    res.json({ success: true, expense: updatedExpense });
  } catch (error) {
    next(error);
  }
});

// Delete expense (only by person who paid or admin)
router.delete('/:eventId/expenses/:expenseId', authenticateToken, async (req, res, next) => {
  try {
    const { eventId, expenseId } = req.params;
    const db = dbManager.getConnection();

    // Get expense and check access
    const expense = db.prepare(`
      SELECT ex.*, e.created_by, fm.role
      FROM event_expenses ex
      JOIN events e ON ex.event_id = e.id
      JOIN elderly el ON e.elderly_id = el.id
      JOIN family_members fm ON el.family_group_id = fm.family_group_id
      WHERE ex.id = ? AND ex.event_id = ? AND fm.user_id = ?
    `).get(expenseId, eventId, req.user.userId);

    if (!expense) {
      return res.status(403).json({
        success: false,
        error: 'You do not have access to this expense'
      });
    }

    // Check if user can delete (must be payer, creator, or admin)
    if (expense.paid_by !== req.user.userId && expense.created_by !== req.user.userId && expense.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'You can only delete expenses you paid for, or if you are the event creator or admin'
      });
    }

    // Delete expense
    db.prepare(`
      DELETE FROM event_expenses WHERE id = ? AND event_id = ?
    `).run(expenseId, eventId);

    res.json({ success: true, message: 'Expense deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
