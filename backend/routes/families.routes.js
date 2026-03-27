const express = require('express');
const familyService = require('../services/family/family-service');
const { authenticateToken } = require('../middleware/auth.middleware');
const {
  verifyFamilyMember,
  requireFamilyAdmin,
  requireFamilyAdminOrCaregiver
} = require('../middleware/family.middleware');

const router = express.Router();

// Intent: Family management and coordination API
// Enables creating families, managing members, and adding elderly profiles

// ============================================================================
// FAMILY MANAGEMENT
// ============================================================================

// Create new family
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { name } = req.body;
    const result = familyService.createFamily(req.user.userId, name);
    res.status(result.success ? 201 : 400).json(result);
  } catch (error) {
    next(error);
  }
});

// Get user's families
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const result = familyService.getFamiliesForUser(req.user.userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get family details
router.get('/:familyId', authenticateToken, verifyFamilyMember, async (req, res, next) => {
  try {
    const { familyId } = req.params;
    const result = familyService.getFamilyDetails(parseInt(familyId), req.user.userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Update family name
router.patch('/:familyId', authenticateToken, verifyFamilyMember, requireFamilyAdmin, async (req, res, next) => {
  try {
    const { familyId } = req.params;
    const result = familyService.updateFamily(parseInt(familyId), req.user.userId, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Delete family
router.delete('/:familyId', authenticateToken, verifyFamilyMember, requireFamilyAdmin, async (req, res, next) => {
  try {
    const { familyId } = req.params;
    const result = familyService.deleteFamily(parseInt(familyId), req.user.userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// MEMBER MANAGEMENT
// ============================================================================

// Add member to family
router.post('/:familyId/members', authenticateToken, verifyFamilyMember, requireFamilyAdmin, async (req, res, next) => {
  try {
    const { familyId } = req.params;
    const { email, role, relationship } = req.body;

    const result = familyService.addMember(
      parseInt(familyId),
      req.user.userId,
      email,
      role,
      relationship
    );

    res.status(result.success ? 201 : 400).json(result);
  } catch (error) {
    next(error);
  }
});

// Update member role or relationship
router.patch('/:familyId/members/:memberId', authenticateToken, verifyFamilyMember, requireFamilyAdmin, async (req, res, next) => {
  try {
    const { familyId, memberId } = req.params;

    const result = familyService.updateMember(
      parseInt(familyId),
      req.user.userId,
      parseInt(memberId),
      req.body
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Remove member from family
router.delete('/:familyId/members/:memberId', authenticateToken, verifyFamilyMember, requireFamilyAdmin, async (req, res, next) => {
  try {
    const { familyId, memberId } = req.params;

    const result = familyService.removeMember(
      parseInt(familyId),
      req.user.userId,
      parseInt(memberId)
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Leave family (member voluntarily leaves)
router.post('/:familyId/leave', authenticateToken, verifyFamilyMember, async (req, res, next) => {
  try {
    const { familyId } = req.params;
    const result = familyService.leaveFamily(parseInt(familyId), req.user.userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// ELDERLY PROFILE MANAGEMENT
// ============================================================================

// Add elderly profile to family
router.post('/:familyId/elderly', authenticateToken, verifyFamilyMember, requireFamilyAdminOrCaregiver, async (req, res, next) => {
  try {
    const { familyId } = req.params;
    const result = familyService.addElderlyProfile(parseInt(familyId), req.user.userId, req.body);
    res.status(result.success ? 201 : 400).json(result);
  } catch (error) {
    next(error);
  }
});

// Get elderly profiles for family
router.get('/:familyId/elderly', authenticateToken, verifyFamilyMember, async (req, res, next) => {
  try {
    const { familyId } = req.params;
    const result = familyService.getElderlyProfiles(parseInt(familyId), req.user.userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Update elderly profile (ADMIN only)
router.patch('/:familyId/elderly/:elderlyId', authenticateToken, verifyFamilyMember, requireFamilyAdmin, async (req, res, next) => {
  try {
    const { familyId, elderlyId } = req.params;
    const result = familyService.updateElderlyProfile(parseInt(familyId), parseInt(elderlyId), req.user.userId, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Delete elderly profile (ADMIN only)
router.delete('/:familyId/elderly/:elderlyId', authenticateToken, verifyFamilyMember, requireFamilyAdmin, async (req, res, next) => {
  try {
    const { familyId, elderlyId } = req.params;
    const result = familyService.deleteElderlyProfile(parseInt(familyId), parseInt(elderlyId), req.user.userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
