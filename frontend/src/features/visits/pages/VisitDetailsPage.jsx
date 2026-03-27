import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Grid,
  Divider,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import { useGetVisitsQuery, useUpdateVisitMutation, useCompleteVisitMutation, useCancelVisitMutation } from '../visitsApi';
import { useAuth } from '../../../shared/hooks/useAuth';

const statusColors = {
  OPEN: 'default',
  ASSIGNED: 'primary',
  COMPLETED: 'success',
  CANCELLED: 'error'
};

export default function VisitDetailsPage() {
  const { visitId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [completionNotes, setCompletionNotes] = useState('');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    scheduledDate: '',
    notes: ''
  });

  const { data, isLoading, error } = useGetVisitsQuery();
  const [updateVisit, { isLoading: isUpdating }] = useUpdateVisitMutation();
  const [completeVisit, { isLoading: isCompleting }] = useCompleteVisitMutation();
  const [cancelVisit, { isLoading: isCancelling }] = useCancelVisitMutation();

  const visit = data?.visits?.find(v => v.id === parseInt(visitId));

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const handleOpenEdit = () => {
    setEditForm({
      scheduledDate: visit.scheduled_date || '',
      notes: visit.notes || ''
    });
    setEditDialogOpen(true);
  };

  const handleUpdateVisit = async () => {
    try {
      await updateVisit({
        visitId: parseInt(visitId),
        scheduledDate: editForm.scheduledDate,
        notes: editForm.notes
      }).unwrap();
      setEditDialogOpen(false);
    } catch (err) {
      console.error('Failed to update visit:', err);
    }
  };

  const handleCompleteVisit = async () => {
    try {
      await completeVisit({
        visitId: parseInt(visitId),
        notes: completionNotes.trim() || null
      }).unwrap();
      setCompleteDialogOpen(false);
      setCompletionNotes('');
    } catch (err) {
      console.error('Failed to complete visit:', err);
    }
  };

  const handleCancelVisit = async () => {
    if (window.confirm('Are you sure you want to cancel this visit?')) {
      try {
        await cancelVisit(parseInt(visitId)).unwrap();
      } catch (err) {
        console.error('Failed to cancel visit:', err);
      }
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !visit) {
    return (
      <Box>
        <Alert severity="error">
          Failed to load visit details. Please try again.
        </Alert>
        <Button onClick={() => navigate('/visits')} sx={{ mt: 2 }}>
          Back to Visits
        </Button>
      </Box>
    );
  }

  const isAssignedToUser = visit.assigned_to === user?.userId;
  const canComplete = isAssignedToUser && visit.status === 'ASSIGNED';
  const canCancel = visit.status !== 'COMPLETED' && visit.status !== 'CANCELLED';
  const canEdit = visit.status !== 'COMPLETED' && visit.status !== 'CANCELLED';

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/visits')} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          Visit to {visit.elderlyName}
        </Typography>
        <Chip label={visit.status} color={statusColors[visit.status]} />
      </Box>

      {/* Visit Info Card */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <CalendarIcon sx={{ mr: 1 }} color="action" />
              <Typography variant="body1">
                {formatDate(visit.scheduled_date)}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <TimeIcon sx={{ mr: 1 }} color="action" />
              <Typography variant="body1">
                {formatTime(visit.scheduled_date)}
              </Typography>
            </Box>

            {visit.assignedToName && (
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PersonIcon sx={{ mr: 1 }} color="action" />
                <Typography variant="body1">
                  Assigned to: {visit.assignedToName}
                  {isAssignedToUser && (
                    <Chip label="You" size="small" color="primary" sx={{ ml: 1 }} />
                  )}
                </Typography>
              </Box>
            )}
          </Grid>

          <Grid item xs={12} md={6}>
            {visit.notes && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Notes
                </Typography>
                <Typography variant="body1">{visit.notes}</Typography>
              </Box>
            )}

            {visit.completion_notes && (
              <Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Completion Notes
                </Typography>
                <Typography variant="body1">{visit.completion_notes}</Typography>
              </Box>
            )}
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            Created by {visit.createdByName}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1 }}>
            {canEdit && (
              <Button
                variant="outlined"
                color="primary"
                startIcon={<EditIcon />}
                onClick={handleOpenEdit}
                disabled={isUpdating}
              >
                Edit
              </Button>
            )}

            {canComplete && (
              <Button
                variant="contained"
                color="success"
                startIcon={<CheckCircleIcon />}
                onClick={() => setCompleteDialogOpen(true)}
                disabled={isCompleting}
              >
                Complete Visit
              </Button>
            )}

            {canCancel && (
              <Button
                variant="outlined"
                color="error"
                startIcon={<CancelIcon />}
                onClick={handleCancelVisit}
                disabled={isCancelling}
              >
                Cancel
              </Button>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Visit Status Details */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Visit Status
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={4}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Typography variant="h4" color={statusColors[visit.status] + '.main'}>
                {visit.status}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Current Status
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Typography variant="h4">
                {visit.created_at ? new Date(visit.created_at).toLocaleDateString() : 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Created On
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Typography variant="h4">
                {visit.completed_at ? new Date(visit.completed_at).toLocaleDateString() : 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Completed On
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Edit Visit Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Visit</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            Update visit details. The scheduled date/time and notes can be modified.
          </Alert>

          <TextField
            label="Scheduled Date & Time"
            type="datetime-local"
            value={editForm.scheduledDate}
            onChange={(e) => setEditForm({ ...editForm, scheduledDate: e.target.value })}
            fullWidth
            margin="normal"
            InputLabelProps={{ shrink: true }}
            required
          />

          <TextField
            label="Notes (optional)"
            multiline
            rows={4}
            fullWidth
            margin="normal"
            value={editForm.notes}
            onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
            placeholder="Add any notes or special instructions..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)} disabled={isUpdating}>
            Cancel
          </Button>
          <Button
            onClick={handleUpdateVisit}
            variant="contained"
            disabled={isUpdating || !editForm.scheduledDate}
          >
            {isUpdating ? <CircularProgress size={24} /> : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Complete Visit Dialog */}
      <Dialog open={completeDialogOpen} onClose={() => setCompleteDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Complete Visit</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            Mark this visit as completed. You can optionally add notes about the visit.
          </Alert>

          <TextField
            label="Completion Notes (optional)"
            multiline
            rows={4}
            fullWidth
            value={completionNotes}
            onChange={(e) => setCompletionNotes(e.target.value)}
            placeholder="How did the visit go? Any observations or important information..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCompleteDialogOpen(false)} disabled={isCompleting}>
            Cancel
          </Button>
          <Button
            onClick={handleCompleteVisit}
            variant="contained"
            color="success"
            disabled={isCompleting}
          >
            {isCompleting ? <CircularProgress size={24} /> : 'Complete Visit'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
