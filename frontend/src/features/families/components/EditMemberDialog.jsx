import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Alert,
  CircularProgress,
  MenuItem,
  Typography
} from '@mui/material';
import { useUpdateMemberMutation } from '../familiesApi';
import { useSelector } from 'react-redux';

const roles = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'CAREGIVER', label: 'Caregiver' },
  { value: 'SUPPORTER', label: 'Supporter' }
];

export default function EditMemberDialog({ open, onClose, familyId, member }) {
  const [formData, setFormData] = useState({
    role: '',
    relationship: ''
  });
  const [updateMember, { isLoading, error }] = useUpdateMemberMutation();
  const currentUser = useSelector(state => state.auth.user);

  // Populate form when member changes
  useEffect(() => {
    if (member) {
      setFormData({
        role: member.role,
        relationship: member.relationship || ''
      });
    }
  }, [member]);

  const handleClose = () => {
    onClose();
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const result = await updateMember({
        familyId,
        memberId: member.id,
        ...formData
      }).unwrap();

      if (result.success) {
        handleClose();
      }
    } catch (err) {
      console.error('Failed to update member:', err);
    }
  };

  const isEditingSelf = member?.userId === currentUser?.id;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Edit Member</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error.data?.error || 'Failed to update member'}
            </Alert>
          )}

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Member: {member?.name} ({member?.email})
          </Typography>

          <TextField
            label="Role"
            name="role"
            select
            fullWidth
            required
            margin="normal"
            value={formData.role}
            onChange={handleChange}
            disabled={isEditingSelf}
            helperText={isEditingSelf ? 'Cannot change your own role' : ''}
          >
            {roles.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Relationship"
            name="relationship"
            fullWidth
            margin="normal"
            value={formData.relationship}
            onChange={handleChange}
            placeholder="Son, Daughter, Friend, etc."
            helperText="Optional"
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
