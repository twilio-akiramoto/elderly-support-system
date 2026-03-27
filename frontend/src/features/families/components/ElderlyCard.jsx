import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Alert,
  TextField,
  MenuItem
} from '@mui/material';
import { Elderly as ElderlyIcon, Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import { useDeleteElderlyMutation, useUpdateElderlyMutation } from '../familiesApi';

export default function ElderlyCard({ elderly, familyId, userRole }) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const [deleteElderly, { isLoading, error }] = useDeleteElderlyMutation();
  const [updateElderly, { isLoading: isUpdating, error: updateError }] = useUpdateElderlyMutation();

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: '',
    date_of_birth: '',
    phone: '',
    timezone: ''
  });
  const formatPhone = (phone) => {
    if (!phone) return 'No phone';
    // Format: +1 (469) 734-8516
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return `+${cleaned[0]} (${cleaned.substring(1, 4)}) ${cleaned.substring(4, 7)}-${cleaned.substring(7)}`;
    }
    return phone;
  };

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const age = calculateAge(elderly.dateOfBirth);

  const handleOpenEdit = () => {
    setEditForm({
      name: elderly.name || '',
      date_of_birth: elderly.dateOfBirth || '',
      phone: elderly.phone || '',
      timezone: elderly.timezone || 'America/Los_Angeles'
    });
    setEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    try {
      await updateElderly({
        familyId,
        elderlyId: elderly.id,
        ...editForm
      }).unwrap();
      setEditDialogOpen(false);
    } catch (err) {
      console.error('Failed to update elderly profile:', err);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteElderly({ familyId, elderlyId: elderly.id }).unwrap();
      setDeleteDialogOpen(false);
    } catch (err) {
      console.error('Failed to delete elderly profile:', err);
    }
  };

  return (
    <>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ElderlyIcon color="primary" />
              <Typography variant="h6">
                {elderly.name}
              </Typography>
            </Box>
            {userRole === 'ADMIN' && (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton
                  size="small"
                  color="primary"
                  onClick={handleOpenEdit}
                  aria-label="edit elderly profile"
                >
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => setDeleteDialogOpen(true)}
                  aria-label="delete elderly profile"
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            )}
          </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {elderly.dateOfBirth && (
            <Typography variant="body2" color="text.secondary">
              Age: {age} years
            </Typography>
          )}

          <Typography variant="body2" color="text.secondary">
            Phone: {formatPhone(elderly.phone)}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Timezone: {elderly.timezone}
          </Typography>

          <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
            Added {new Date(elderly.createdAt).toLocaleDateString()}
          </Typography>
        </Box>
      </CardContent>
    </Card>

    {/* Edit Dialog */}
    <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
      <DialogTitle>Edit Elderly Profile</DialogTitle>
      <DialogContent>
        {updateError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {updateError.data?.error || 'Failed to update elderly profile'}
          </Alert>
        )}
        <TextField
          label="Name"
          value={editForm.name}
          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
          fullWidth
          margin="normal"
          required
        />
        <TextField
          label="Date of Birth"
          type="date"
          value={editForm.date_of_birth}
          onChange={(e) => setEditForm({ ...editForm, date_of_birth: e.target.value })}
          fullWidth
          margin="normal"
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="Phone Number"
          value={editForm.phone}
          onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
          fullWidth
          margin="normal"
          placeholder="+14695551234"
        />
        <TextField
          label="Timezone"
          value={editForm.timezone}
          onChange={(e) => setEditForm({ ...editForm, timezone: e.target.value })}
          fullWidth
          margin="normal"
          select
        >
          <MenuItem value="America/New_York">Eastern Time</MenuItem>
          <MenuItem value="America/Chicago">Central Time</MenuItem>
          <MenuItem value="America/Denver">Mountain Time</MenuItem>
          <MenuItem value="America/Los_Angeles">Pacific Time</MenuItem>
          <MenuItem value="America/Anchorage">Alaska Time</MenuItem>
          <MenuItem value="Pacific/Honolulu">Hawaii Time</MenuItem>
        </TextField>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setEditDialogOpen(false)} disabled={isUpdating}>
          Cancel
        </Button>
        <Button
          onClick={handleUpdate}
          variant="contained"
          disabled={isUpdating || !editForm.name}
        >
          {isUpdating ? <CircularProgress size={24} /> : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>

    {/* Delete Confirmation Dialog */}
    <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
      <DialogTitle>Delete Elderly Profile</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error.data?.error || 'Failed to delete elderly profile'}
          </Alert>
        )}
        <Typography>
          Are you sure you want to delete <strong>{elderly.name}</strong>'s profile?
        </Typography>
        <Typography sx={{ mt: 2 }} color="error">
          This will also delete all associated visits, events, and alerts. This action cannot be undone.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setDeleteDialogOpen(false)} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          onClick={handleDelete}
          color="error"
          variant="contained"
          disabled={isLoading}
        >
          {isLoading ? <CircularProgress size={24} /> : 'Delete Profile'}
        </Button>
      </DialogActions>
    </Dialog>
  </>
  );
}
