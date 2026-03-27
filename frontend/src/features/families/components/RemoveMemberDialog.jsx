import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Alert,
  CircularProgress,
  Typography
} from '@mui/material';
import { useRemoveMemberMutation } from '../familiesApi';

export default function RemoveMemberDialog({ open, onClose, familyId, member }) {
  const [removeMember, { isLoading, error }] = useRemoveMemberMutation();

  const handleClose = () => {
    onClose();
  };

  const handleRemove = async () => {
    try {
      const result = await removeMember({
        familyId,
        memberId: member.id
      }).unwrap();

      if (result.success) {
        handleClose();
      }
    } catch (err) {
      console.error('Failed to remove member:', err);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Confirm Removal</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error.data?.error || 'Failed to remove member'}
          </Alert>
        )}

        <Typography>
          Are you sure you want to remove <strong>{member?.name}</strong> from this family?
        </Typography>

        {member?.role === 'ADMIN' && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            This member is an admin. Make sure another admin exists before removing.
          </Alert>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          onClick={handleRemove}
          color="error"
          variant="contained"
          disabled={isLoading}
        >
          {isLoading ? <CircularProgress size={24} /> : 'Remove'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
