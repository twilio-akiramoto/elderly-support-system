const dbManager = require('../../config/database');

// Intent: Fair allocation algorithm for weekend visits
// Distributes visits equitably across family members based on history
class FairAllocationService {
  // Calculate fair visit allocation for open slots
  calculateFairAllocation(elderlyId, openSlots) {
    const db = dbManager.getConnection();

    // Get visit history for last 90 days
    const visitHistory = db.prepare(`
      SELECT
        assigned_to,
        u.name,
        COUNT(*) as visit_count,
        MAX(slot_date) as last_visit_date
      FROM visit_slots vs
      JOIN users u ON vs.assigned_to = u.id
      WHERE vs.elderly_id = ?
        AND vs.status IN ('COMPLETED', 'ASSIGNED')
        AND vs.slot_date >= date('now', '-90 days')
      GROUP BY assigned_to
      ORDER BY visit_count ASC, last_visit_date ASC
    `).all(elderlyId);

    // TODO: Implement fair allocation algorithm
    // Priority: least visits first, then least recent visit

    return {
      success: true,
      suggestions: [],
      reasoning: 'Fair allocation algorithm - implementation pending'
    };
  }

  // Get visit statistics for transparency
  getVisitStatistics(elderlyId, familyGroupId) {
    // TODO: Implement visit statistics
    return {
      success: true,
      statistics: []
    };
  }
}

module.exports = new FairAllocationService();
