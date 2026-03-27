const dbManager = require('../config/database');

// Intent: Verify family membership and role-based access control
// Protects family-specific routes with membership and role checks

// Verify user is a member of the family
function verifyFamilyMember(req, res, next) {
  const familyId = req.params.familyId;
  const userId = req.user.userId;

  const db = dbManager.getConnection();

  const member = db.prepare(`
    SELECT role FROM family_members
    WHERE family_group_id = ? AND user_id = ?
  `).get(familyId, userId);

  if (!member) {
    return res.status(403).json({
      success: false,
      error: 'You are not a member of this family'
    });
  }

  // Attach role to request for use in route handlers
  req.familyRole = member.role;
  next();
}

// Require ADMIN role
function requireFamilyAdmin(req, res, next) {
  if (req.familyRole !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      error: 'Admin role required for this action'
    });
  }

  next();
}

// Require ADMIN or CAREGIVER role
function requireFamilyAdminOrCaregiver(req, res, next) {
  if (req.familyRole !== 'ADMIN' && req.familyRole !== 'CAREGIVER') {
    return res.status(403).json({
      success: false,
      error: 'Admin or Caregiver role required for this action'
    });
  }

  next();
}

module.exports = {
  verifyFamilyMember,
  requireFamilyAdmin,
  requireFamilyAdminOrCaregiver
};
