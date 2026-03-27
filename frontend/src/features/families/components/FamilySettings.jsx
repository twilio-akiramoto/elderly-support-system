import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { useUpdateFamilyMutation, useDeleteFamilyMutation } from '../familiesApi';
import { useNavigate } from 'react-router-dom';

export default function FamilySettings({ family }) {
  const [editedName, setEditedName] = useState(family.name);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [updateFamily, { isLoading: isUpdating, error: updateError }] = useUpdateFamilyMutation();
  const [deleteFamily, { isLoading: isDeleting, error: deleteError }] = useDeleteFamilyMutation();
  const navigate = useNavigate();

  const handleUpdateName = async () => {
    if (editedName.trim().length < 2) {
      return;
    }

    try {
      const result = await updateFamily({
        familyId: family.id,
        name: editedName.trim()
      }).unwrap();

      if (result.success) {
        // Name updated successfully
      }
    } catch (err) {
      console.error('Failed to update family name:', err);
    }
  };

  const handleDelete = async () => {
    try {
      const result = await deleteFamily(family.id).unwrap();

      if (result.success) {
        navigate('/families');
      }
    } catch (err) {
      console.error('Failed to delete family:', err);
    }
  };

  const hasElderlyProfiles = family.elderly && family.elderly.length > 0;

  return (
    <Box>
      {/* Edit Family Name */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Family Settings
          </Typography>

          {updateError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {updateError.data?.error || 'Failed to update family name'}
            </Alert>
          )}

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <TextField
              label="Family Name"
              fullWidth
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
              helperText="2-100 characters"
            />
            <Button
              variant="contained"
              onClick={handleUpdateName}
              disabled={isUpdating || editedName === family.name || editedName.trim().length < 2}
            >
              {isUpdating ? <CircularProgress size={24} /> : 'Save'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Delete Family */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Danger Zone
          </Typography>

          {deleteError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {deleteError.data?.error || 'Failed to delete family'}
            </Alert>
          )}

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Permanently delete this family. This action cannot be undone.
          </Typography>

          {hasElderlyProfiles && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Cannot delete family with elderly profiles. Remove all elderly profiles first.
            </Alert>
          )}

          <Button
            variant="outlined"
            color="error"
            onClick={() => setDeleteConfirmOpen(true)}
            disabled={hasElderlyProfiles || isDeleting}
          >
            Delete Family
          </Button>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to permanently delete <strong>{family.name}</strong>?
          </Typography>
          <Typography sx={{ mt: 2 }} color="error">
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              setDeleteConfirmOpen(false);
              handleDelete();
            }}
            color="error"
            variant="contained"
            disabled={isDeleting}
          >
            {isDeleting ? <CircularProgress size={24} /> : 'Delete Forever'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
