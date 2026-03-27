import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  Box,
  Button
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, PersonAdd as PersonAddIcon } from '@mui/icons-material';

const roleColors = {
  ADMIN: 'error',
  CAREGIVER: 'primary',
  SUPPORTER: 'success'
};

export default function MembersTable({ members, userRole, onAddMember, onEditMember, onRemoveMember }) {
  const isAdmin = userRole === 'ADMIN';

  return (
    <Box>
      {isAdmin && (
        <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={onAddMember}
          >
            Add Member
          </Button>
        </Box>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Member</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Relationship</TableCell>
              {isAdmin && <TableCell align="right">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {members.map((member) => (
              <TableRow key={member.id}>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      {member.name.charAt(0)}
                    </Avatar>
                    {member.name}
                  </Box>
                </TableCell>
                <TableCell>{member.email}</TableCell>
                <TableCell>{member.phone || '-'}</TableCell>
                <TableCell>
                  <Chip
                    label={member.role}
                    color={roleColors[member.role]}
                    size="small"
                  />
                </TableCell>
                <TableCell>{member.relationship || '-'}</TableCell>
                {isAdmin && (
                  <TableCell align="right">
                    <Tooltip title="Edit member">
                      <IconButton
                        size="small"
                        onClick={() => onEditMember(member)}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Remove member">
                      <IconButton
                        size="small"
                        onClick={() => onRemoveMember(member)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
