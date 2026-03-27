import React, { useState } from 'react';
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
  FormHelperText,
  Box
} from '@mui/material';
import { useAddMemberMutation } from '../familiesApi';

const roles = [
  { value: 'ADMIN', label: 'Admin - Full control' },
  { value: 'CAREGIVER', label: 'Caregiver - Can add elderly, trigger alerts' },
  { value: 'SUPPORTER', label: 'Supporter - View only, trigger alerts' }
];

export default function AddMemberDialog({ open, onClose, familyId }) {
  const [formData, setFormData] = useState({
    email: '',
    role: 'CAREGIVER',
    relationship: ''
  });
  const [addMember, { isLoading, error }] = useAddMemberMutation();

  const handleClose = () => {
    setFormData({ email: '', role: 'CAREGIVER', relationship: '' });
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
      const result = await addMember({
        familyId,
        ...formData
      }).unwrap();

      if (result.success) {
        handleClose();
      }
    } catch (err) {
      console.error('Failed to add member:', err);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add Family Member</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error.data?.error || 'Failed to add member'}
            </Alert>
          )}

          <TextField
            label="Email"
            name="email"
            type="email"
            fullWidth
            required
            margin="normal"
            value={formData.email}
            onChange={handleChange}
            helperText="User must have an account"
            autoFocus
          />

          <TextField
            label="Role"
            name="role"
            select
            fullWidth
            required
            margin="normal"
            value={formData.role}
            onChange={handleChange}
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
            {isLoading ? <CircularProgress size={24} /> : 'Add Member'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
