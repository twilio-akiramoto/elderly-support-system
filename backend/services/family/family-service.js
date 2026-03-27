const validator = require('validator');
const dbManager = require('../../config/database');

// Intent: Family management and member coordination
// Handles family groups, member management, and elderly profiles
class FamilyService {
  // Create new family group
  createFamily(userId, name) {
    // Validation
    if (!name || typeof name !== 'string') {
      return { success: false, error: 'Family name is required' };
    }

    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return { success: false, error: 'Family name must be between 2 and 100 characters' };
    }

    const db = dbManager.getConnection();

    try {
      // Create family and add creator as admin in transaction
      const createFamilyTransaction = db.transaction(() => {
        const familyResult = db.prepare(`
          INSERT INTO family_groups (name, created_by)
          VALUES (?, ?)
        `).run(trimmedName, userId);

        const familyId = familyResult.lastInsertRowid;

        db.prepare(`
          INSERT INTO family_members (family_group_id, user_id, role)
          VALUES (?, ?, 'ADMIN')
        `).run(familyId, userId);

        return familyId;
      });

      const familyId = createFamilyTransaction();

      // Get created family with creator info
      const family = db.prepare(`
        SELECT
          fg.id,
          fg.name,
          fg.created_by,
          fg.created_at,
          u.name as creator_name
        FROM family_groups fg
        JOIN users u ON fg.created_by = u.id
        WHERE fg.id = ?
      `).get(familyId);

      return {
        success: true,
        family: {
          id: family.id,
          name: family.name,
          createdBy: family.created_by,
          createdAt: family.created_at,
          creatorName: family.creator_name,
          role: 'ADMIN'
        }
      };
    } catch (error) {
      console.error('Create family error:', error);
      return { success: false, error: 'Failed to create family' };
    }
  }

  // Get all families for user
  getFamiliesForUser(userId) {
    const db = dbManager.getConnection();

    try {
      const families = db.prepare(`
        SELECT
          fg.id,
          fg.name,
          fg.created_at,
          fm.role,
          fm.relationship,
          (SELECT COUNT(*) FROM family_members WHERE family_group_id = fg.id) as member_count,
          (SELECT COUNT(*) FROM elderly WHERE family_group_id = fg.id) as elderly_count
        FROM family_groups fg
        JOIN family_members fm ON fg.id = fm.family_group_id
        WHERE fm.user_id = ?
        ORDER BY fg.created_at DESC
      `).all(userId);

      return {
        success: true,
        families: families.map(f => ({
          id: f.id,
          name: f.name,
          role: f.role,
          relationship: f.relationship,
          memberCount: f.member_count,
          elderlyCount: f.elderly_count,
          createdAt: f.created_at
        }))
      };
    } catch (error) {
      console.error('Get families error:', error);
      return { success: false, error: 'Failed to retrieve families' };
    }
  }

  // Get family details with members and elderly
  getFamilyDetails(familyId, userId) {
    const db = dbManager.getConnection();

    try {
      // Verify user is member
      const membership = db.prepare(`
        SELECT role FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, userId);

      if (!membership) {
        return { success: false, error: 'You are not a member of this family' };
      }

      // Get family info
      const family = db.prepare(`
        SELECT id, name, created_by, created_at
        FROM family_groups
        WHERE id = ?
      `).get(familyId);

      if (!family) {
        return { success: false, error: 'Family not found' };
      }

      // Get members
      const members = db.prepare(`
        SELECT
          fm.id,
          fm.user_id,
          fm.role,
          fm.relationship,
          fm.joined_at,
          u.name,
          u.email,
          u.phone
        FROM family_members fm
        JOIN users u ON fm.user_id = u.id
        WHERE fm.family_group_id = ?
        ORDER BY
          CASE fm.role
            WHEN 'ADMIN' THEN 1
            WHEN 'CAREGIVER' THEN 2
            WHEN 'SUPPORTER' THEN 3
          END,
          fm.joined_at
      `).all(familyId);

      // Get elderly profiles
      const elderly = db.prepare(`
        SELECT
          id,
          name,
          date_of_birth,
          phone,
          timezone,
          created_at
        FROM elderly
        WHERE family_group_id = ?
        ORDER BY created_at
      `).all(familyId);

      return {
        success: true,
        family: {
          id: family.id,
          name: family.name,
          createdBy: family.created_by,
          createdAt: family.created_at,
          userRole: membership.role,
          members: members.map(m => ({
            id: m.id,
            userId: m.user_id,
            name: m.name,
            email: m.email,
            phone: m.phone,
            role: m.role,
            relationship: m.relationship,
            joinedAt: m.joined_at
          })),
          elderly: elderly.map(e => ({
            id: e.id,
            name: e.name,
            dateOfBirth: e.date_of_birth,
            phone: e.phone,
            timezone: e.timezone,
            createdAt: e.created_at
          }))
        }
      };
    } catch (error) {
      console.error('Get family details error:', error);
      return { success: false, error: 'Failed to retrieve family details' };
    }
  }

  // Update family name
  updateFamily(familyId, userId, updates) {
    const { name } = updates;

    // Validation
    if (!name || typeof name !== 'string') {
      return { success: false, error: 'Family name is required' };
    }

    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return { success: false, error: 'Family name must be between 2 and 100 characters' };
    }

    const db = dbManager.getConnection();

    try {
      // Verify user is admin
      const member = db.prepare(`
        SELECT role FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, userId);

      if (!member) {
        return { success: false, error: 'You are not a member of this family' };
      }

      if (member.role !== 'ADMIN') {
        return { success: false, error: 'Admin role required for this action' };
      }

      // Update family
      db.prepare(`
        UPDATE family_groups
        SET name = ?
        WHERE id = ?
      `).run(trimmedName, familyId);

      return {
        success: true,
        message: 'Family updated successfully'
      };
    } catch (error) {
      console.error('Update family error:', error);
      return { success: false, error: 'Failed to update family' };
    }
  }

  // Delete family (admin only, no elderly profiles)
  deleteFamily(familyId, userId) {
    const db = dbManager.getConnection();

    try {
      // Verify user is admin
      const member = db.prepare(`
        SELECT role FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, userId);

      if (!member) {
        return { success: false, error: 'You are not a member of this family' };
      }

      if (member.role !== 'ADMIN') {
        return { success: false, error: 'Admin role required for this action' };
      }

      // Check for elderly profiles
      const elderlyCount = db.prepare(`
        SELECT COUNT(*) as count FROM elderly
        WHERE family_group_id = ?
      `).get(familyId).count;

      if (elderlyCount > 0) {
        return {
          success: false,
          error: 'Cannot delete family with elderly profiles. Please remove elderly profiles first.'
        };
      }

      // Delete family (cascade will remove family_members)
      db.prepare(`
        DELETE FROM family_groups WHERE id = ?
      `).run(familyId);

      return {
        success: true,
        message: 'Family deleted successfully'
      };
    } catch (error) {
      console.error('Delete family error:', error);
      return { success: false, error: 'Failed to delete family' };
    }
  }

  // Add member to family
  addMember(familyId, adminUserId, targetEmail, role, relationship) {
    // Validate role
    const validRoles = ['ADMIN', 'CAREGIVER', 'SUPPORTER'];
    if (!validRoles.includes(role)) {
      return { success: false, error: 'Invalid role. Must be ADMIN, CAREGIVER, or SUPPORTER' };
    }

    // Validate email
    if (!targetEmail || !validator.isEmail(targetEmail)) {
      return { success: false, error: 'Valid email address is required' };
    }

    const db = dbManager.getConnection();

    try {
      // Verify admin is actually admin
      const admin = db.prepare(`
        SELECT role FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, adminUserId);

      if (!admin || admin.role !== 'ADMIN') {
        return { success: false, error: 'Admin role required for this action' };
      }

      // Find target user
      const targetUser = db.prepare(`
        SELECT id, name, email FROM users WHERE email = ?
      `).get(targetEmail);

      if (!targetUser) {
        return {
          success: false,
          error: 'User not found. They need to sign up first.'
        };
      }

      // Check if already member
      const existingMember = db.prepare(`
        SELECT id FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, targetUser.id);

      if (existingMember) {
        return { success: false, error: 'User is already a member of this family' };
      }

      // Add member
      const result = db.prepare(`
        INSERT INTO family_members (family_group_id, user_id, role, relationship)
        VALUES (?, ?, ?, ?)
      `).run(familyId, targetUser.id, role, relationship || null);

      return {
        success: true,
        member: {
          id: result.lastInsertRowid,
          userId: targetUser.id,
          name: targetUser.name,
          email: targetUser.email,
          role: role,
          relationship: relationship
        }
      };
    } catch (error) {
      console.error('Add member error:', error);
      return { success: false, error: 'Failed to add member' };
    }
  }

  // Update member role or relationship
  updateMember(familyId, adminUserId, memberId, updates) {
    const { role, relationship } = updates;

    // Validate role if provided
    if (role) {
      const validRoles = ['ADMIN', 'CAREGIVER', 'SUPPORTER'];
      if (!validRoles.includes(role)) {
        return { success: false, error: 'Invalid role. Must be ADMIN, CAREGIVER, or SUPPORTER' };
      }
    }

    const db = dbManager.getConnection();

    try {
      // Verify admin
      const admin = db.prepare(`
        SELECT role FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, adminUserId);

      if (!admin || admin.role !== 'ADMIN') {
        return { success: false, error: 'Admin role required for this action' };
      }

      // Get target member
      const targetMember = db.prepare(`
        SELECT user_id, role FROM family_members
        WHERE id = ? AND family_group_id = ?
      `).get(memberId, familyId);

      if (!targetMember) {
        return { success: false, error: 'Member not found' };
      }

      // Prevent self-role change
      if (targetMember.user_id === adminUserId && role) {
        return { success: false, error: 'Cannot change your own role' };
      }

      // Build update query
      const updates_to_apply = [];
      const params = [];

      if (role) {
        updates_to_apply.push('role = ?');
        params.push(role);
      }

      if (relationship !== undefined) {
        updates_to_apply.push('relationship = ?');
        params.push(relationship || null);
      }

      if (updates_to_apply.length === 0) {
        return { success: false, error: 'No updates provided' };
      }

      params.push(memberId, familyId);

      db.prepare(`
        UPDATE family_members
        SET ${updates_to_apply.join(', ')}
        WHERE id = ? AND family_group_id = ?
      `).run(...params);

      return {
        success: true,
        message: 'Member updated successfully'
      };
    } catch (error) {
      console.error('Update member error:', error);
      return { success: false, error: 'Failed to update member' };
    }
  }

  // Remove member from family
  removeMember(familyId, adminUserId, memberId) {
    const db = dbManager.getConnection();

    try {
      // Verify admin
      const admin = db.prepare(`
        SELECT role FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, adminUserId);

      if (!admin || admin.role !== 'ADMIN') {
        return { success: false, error: 'Admin role required for this action' };
      }

      // Get target member
      const targetMember = db.prepare(`
        SELECT user_id, role FROM family_members
        WHERE id = ? AND family_group_id = ?
      `).get(memberId, familyId);

      if (!targetMember) {
        return { success: false, error: 'Member not found' };
      }

      // Prevent self-removal
      if (targetMember.user_id === adminUserId) {
        return { success: false, error: 'Cannot remove yourself. Use the leave endpoint instead.' };
      }

      // Check if removing last admin
      if (targetMember.role === 'ADMIN') {
        const adminCount = db.prepare(`
          SELECT COUNT(*) as count FROM family_members
          WHERE family_group_id = ? AND role = 'ADMIN'
        `).get(familyId).count;

        if (adminCount === 1) {
          return {
            success: false,
            error: 'Cannot remove the last admin. Promote another member to admin first.'
          };
        }
      }

      // Remove member
      db.prepare(`
        DELETE FROM family_members
        WHERE id = ? AND family_group_id = ?
      `).run(memberId, familyId);

      return {
        success: true,
        message: 'Member removed successfully'
      };
    } catch (error) {
      console.error('Remove member error:', error);
      return { success: false, error: 'Failed to remove member' };
    }
  }

  // Leave family (member voluntarily leaves)
  leaveFamily(familyId, userId) {
    const db = dbManager.getConnection();

    try {
      // Get member info
      const member = db.prepare(`
        SELECT id, role FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, userId);

      if (!member) {
        return { success: false, error: 'You are not a member of this family' };
      }

      // Check if last admin
      if (member.role === 'ADMIN') {
        const adminCount = db.prepare(`
          SELECT COUNT(*) as count FROM family_members
          WHERE family_group_id = ? AND role = 'ADMIN'
        `).get(familyId).count;

        if (adminCount === 1) {
          return {
            success: false,
            error: 'Cannot leave as the last admin. Transfer admin role to another member first.'
          };
        }
      }

      // Remove member
      db.prepare(`
        DELETE FROM family_members WHERE id = ?
      `).run(member.id);

      return {
        success: true,
        message: 'You have left the family'
      };
    } catch (error) {
      console.error('Leave family error:', error);
      return { success: false, error: 'Failed to leave family' };
    }
  }

  // Add elderly profile to family
  addElderlyProfile(familyId, userId, elderlyData) {
    const { name, dateOfBirth, phone, timezone } = elderlyData;

    // Validation
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return { success: false, error: 'Elderly name is required (minimum 2 characters)' };
    }

    // Validate phone if provided
    if (phone && !validator.isMobilePhone(phone, 'any', { strictMode: false })) {
      return { success: false, error: 'Invalid phone number format' };
    }

    const db = dbManager.getConnection();

    try {
      // Verify user is admin or caregiver
      const member = db.prepare(`
        SELECT role FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, userId);

      if (!member) {
        return { success: false, error: 'You are not a member of this family' };
      }

      if (member.role !== 'ADMIN' && member.role !== 'CAREGIVER') {
        return { success: false, error: 'Admin or Caregiver role required to add elderly profiles' };
      }

      // Create elderly profile
      const result = db.prepare(`
        INSERT INTO elderly (family_group_id, name, date_of_birth, phone, timezone)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        familyId,
        name.trim(),
        dateOfBirth || null,
        phone || null,
        timezone || 'America/Los_Angeles'
      );

      const elderlyId = result.lastInsertRowid;

      // Get created profile
      const elderly = db.prepare(`
        SELECT id, family_group_id, name, date_of_birth, phone, timezone, created_at
        FROM elderly WHERE id = ?
      `).get(elderlyId);

      return {
        success: true,
        elderly: {
          id: elderly.id,
          familyGroupId: elderly.family_group_id,
          name: elderly.name,
          dateOfBirth: elderly.date_of_birth,
          phone: elderly.phone,
          timezone: elderly.timezone,
          createdAt: elderly.created_at
        }
      };
    } catch (error) {
      console.error('Add elderly profile error:', error);
      return { success: false, error: 'Failed to add elderly profile' };
    }
  }

  // Update elderly profile (ADMIN only)
  updateElderlyProfile(familyId, elderlyId, userId, updates) {
    const db = dbManager.getConnection();

    try {
      // Verify user is admin
      const member = db.prepare(`
        SELECT role FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, userId);

      if (!member) {
        return { success: false, error: 'You are not a member of this family' };
      }

      if (member.role !== 'ADMIN') {
        return { success: false, error: 'Admin role required to update elderly profiles' };
      }

      // Verify elderly belongs to this family
      const elderly = db.prepare(`
        SELECT id FROM elderly
        WHERE id = ? AND family_group_id = ?
      `).get(elderlyId, familyId);

      if (!elderly) {
        return { success: false, error: 'Elderly profile not found in this family' };
      }

      // Validate updates
      const { name, date_of_birth, phone, timezone, preferences } = updates;

      if (name !== undefined) {
        if (!name || typeof name !== 'string' || name.trim().length < 2) {
          return { success: false, error: 'Name must be at least 2 characters' };
        }
      }

      if (date_of_birth !== undefined) {
        if (date_of_birth && !validator.isDate(date_of_birth)) {
          return { success: false, error: 'Invalid date of birth format' };
        }
      }

      if (phone !== undefined) {
        if (phone && !validator.isMobilePhone(phone, 'any', { strictMode: false })) {
          return { success: false, error: 'Invalid phone number format' };
        }
      }

      // Build update query dynamically
      const updateFields = [];
      const updateValues = [];

      if (name !== undefined) {
        updateFields.push('name = ?');
        updateValues.push(name.trim());
      }

      if (date_of_birth !== undefined) {
        updateFields.push('date_of_birth = ?');
        updateValues.push(date_of_birth || null);
      }

      if (phone !== undefined) {
        updateFields.push('phone = ?');
        updateValues.push(phone || null);
      }

      if (timezone !== undefined) {
        updateFields.push('timezone = ?');
        updateValues.push(timezone || 'America/Los_Angeles');
      }

      if (preferences !== undefined) {
        updateFields.push('preferences = ?');
        updateValues.push(typeof preferences === 'string' ? preferences : JSON.stringify(preferences));
      }

      if (updateFields.length === 0) {
        return { success: false, error: 'No fields to update' };
      }

      updateFields.push('updated_at = CURRENT_TIMESTAMP');
      updateValues.push(elderlyId, familyId);

      const query = `
        UPDATE elderly
        SET ${updateFields.join(', ')}
        WHERE id = ? AND family_group_id = ?
      `;

      db.prepare(query).run(...updateValues);

      // Get updated elderly profile
      const updatedElderly = db.prepare(`
        SELECT id, family_group_id, name, date_of_birth, phone, timezone, preferences, created_at, updated_at
        FROM elderly WHERE id = ?
      `).get(elderlyId);

      return {
        success: true,
        elderly: {
          id: updatedElderly.id,
          familyGroupId: updatedElderly.family_group_id,
          name: updatedElderly.name,
          dateOfBirth: updatedElderly.date_of_birth,
          phone: updatedElderly.phone,
          timezone: updatedElderly.timezone,
          preferences: updatedElderly.preferences,
          createdAt: updatedElderly.created_at,
          updatedAt: updatedElderly.updated_at
        },
        message: 'Elderly profile updated successfully'
      };
    } catch (error) {
      console.error('Update elderly profile error:', error);
      return { success: false, error: 'Failed to update elderly profile' };
    }
  }

  // Delete elderly profile (ADMIN only)
  deleteElderlyProfile(familyId, elderlyId, userId) {
    const db = dbManager.getConnection();

    try {
      // Verify user is admin
      const member = db.prepare(`
        SELECT role FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, userId);

      if (!member) {
        return { success: false, error: 'You are not a member of this family' };
      }

      if (member.role !== 'ADMIN') {
        return { success: false, error: 'Admin role required to delete elderly profiles' };
      }

      // Verify elderly belongs to this family
      const elderly = db.prepare(`
        SELECT id FROM elderly
        WHERE id = ? AND family_group_id = ?
      `).get(elderlyId, familyId);

      if (!elderly) {
        return { success: false, error: 'Elderly profile not found in this family' };
      }

      // Delete elderly profile (CASCADE will handle related records)
      db.prepare(`
        DELETE FROM elderly
        WHERE id = ? AND family_group_id = ?
      `).run(elderlyId, familyId);

      return {
        success: true,
        message: 'Elderly profile deleted successfully'
      };
    } catch (error) {
      console.error('Delete elderly profile error:', error);
      return { success: false, error: 'Failed to delete elderly profile' };
    }
  }

  // Get elderly profiles for family
  getElderlyProfiles(familyId, userId) {
    const db = dbManager.getConnection();

    try {
      // Verify user is member
      const member = db.prepare(`
        SELECT role FROM family_members
        WHERE family_group_id = ? AND user_id = ?
      `).get(familyId, userId);

      if (!member) {
        return { success: false, error: 'You are not a member of this family' };
      }

      // Get elderly profiles
      const elderly = db.prepare(`
        SELECT
          id,
          family_group_id,
          name,
          date_of_birth,
          phone,
          timezone,
          created_at,
          updated_at
        FROM elderly
        WHERE family_group_id = ?
        ORDER BY created_at
      `).all(familyId);

      return {
        success: true,
        elderly: elderly.map(e => ({
          id: e.id,
          familyGroupId: e.family_group_id,
          name: e.name,
          dateOfBirth: e.date_of_birth,
          phone: e.phone,
          timezone: e.timezone,
          createdAt: e.created_at,
          updatedAt: e.updated_at
        }))
      };
    } catch (error) {
      console.error('Get elderly profiles error:', error);
      return { success: false, error: 'Failed to retrieve elderly profiles' };
    }
  }
}

module.exports = new FamilyService();
