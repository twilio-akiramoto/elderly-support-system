import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  MenuItem,
  Alert,
  CircularProgress,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useGetFamiliesQuery } from '../../families/familiesApi';
import { useTriggerAlertMutation } from '../alertsApi';
import { ALERT_TYPES, SEVERITY_LEVELS } from '../../../shared/utils/constants';

export default function TriggerAlertPage() {
  const navigate = useNavigate();
  const user = useSelector(state => state.auth.user);
  const accessToken = useSelector(state => state.auth.tokens?.accessToken);
  const { data: familiesData, isLoading: familiesLoading } = useGetFamiliesQuery();
  const [triggerAlert, { isLoading, error }] = useTriggerAlertMutation();

  const [formData, setFormData] = useState({
    elderlyId: '',
    alertType: 'FALL',
    severity: 'EMERGENCY',
    message: ''
  });
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [elderlyOptions, setElderlyOptions] = useState([]);
  const [loadingElderly, setLoadingElderly] = useState(false);

  const families = familiesData?.families || [];

  // Fetch elderly profiles from all families
  useEffect(() => {
    const fetchElderlyProfiles = async () => {
      if (families.length === 0) {
        setElderlyOptions([]);
        return;
      }

      setLoadingElderly(true);
      const allElderly = [];

      try {
        // Fetch details for each family
        const detailsPromises = families.map(async (family) => {
          const response = await fetch(
            `${process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}/families/${family.id}`,
            {
              headers: {
                'Authorization': `Bearer ${accessToken || ''}`
              }
            }
          );

          if (response.ok) {
            const data = await response.json();
            if (data.family?.elderly) {
              return data.family.elderly.map(elderly => ({
                id: elderly.id,
                name: elderly.name,
                familyName: family.name
              }));
            }
          }
          return [];
        });

        const results = await Promise.all(detailsPromises);
        const flattenedElderly = results.flat();
        setElderlyOptions(flattenedElderly);
      } catch (err) {
        console.error('Failed to fetch elderly profiles:', err);
        setElderlyOptions([]);
      } finally {
        setLoadingElderly(false);
      }
    };

    fetchElderlyProfiles();
  }, [families.length, accessToken]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setValidationError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    if (!formData.elderlyId) {
      setValidationError('Please select an elderly person');
      return;
    }
    if (!formData.message.trim()) {
      setValidationError('Please describe the situation');
      return;
    }

    setConfirmDialogOpen(true);
  };

  const handleConfirm = async () => {
    try {
      const result = await triggerAlert({
        elderlyId: parseInt(formData.elderlyId),
        alertType: formData.alertType,
        severity: formData.severity,
        message: formData.message.trim()
      }).unwrap();

      if (result.success) {
        setConfirmDialogOpen(false);
        navigate('/alerts');
      }
    } catch (err) {
      console.error('Failed to trigger alert:', err);
      setConfirmDialogOpen(false);
    }
  };

  const canTriggerAlert = user?.phoneVerified && user?.smsOptIn;
  const isInFamily = elderlyOptions.length > 0;

  if (familiesLoading || loadingElderly) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Trigger Emergency Alert
      </Typography>

      {/* Info Banner */}
      <Alert severity="info" sx={{ mt: 2, mb: 2 }}>
        All family members (Admin, Caregiver, and Supporter) can trigger emergency alerts for their elderly relatives.
      </Alert>

      {/* Verification Warning */}
      {!canTriggerAlert && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          You need to verify your phone and opt-in to SMS alerts before you can trigger emergency alerts.
          You can still view the form below.
        </Alert>
      )}

      {/* No Family Warning */}
      {!isInFamily && canTriggerAlert && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          You need to be part of a family with elderly profiles to trigger alerts.
          Create or join a family first, then add elderly profiles.
        </Alert>
      )}

      <Paper sx={{ p: 3, mt: 3, maxWidth: 600 }}>
        <form onSubmit={handleSubmit}>
          {(error || validationError) && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {validationError || error.data?.error || 'Failed to trigger alert'}
            </Alert>
          )}

          <TextField
            label="Elderly Person"
            name="elderlyId"
            select
            fullWidth
            required
            margin="normal"
            value={formData.elderlyId}
            onChange={handleChange}
          >
            {elderlyOptions.length === 0 ? (
              <MenuItem disabled>No elderly profiles available</MenuItem>
            ) : (
              elderlyOptions.map((elderly) => (
                <MenuItem key={elderly.id} value={elderly.id}>
                  {elderly.name} ({elderly.familyName})
                </MenuItem>
              ))
            )}
          </TextField>

          <TextField
            label="Alert Type"
            name="alertType"
            select
            fullWidth
            required
            margin="normal"
            value={formData.alertType}
            onChange={handleChange}
          >
            {Object.entries(ALERT_TYPES).map(([key, type]) => (
              <MenuItem key={key} value={key}>
                {type.icon} {type.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Severity"
            name="severity"
            select
            fullWidth
            required
            margin="normal"
            value={formData.severity}
            onChange={handleChange}
          >
            {Object.entries(SEVERITY_LEVELS).map(([key, level]) => (
              <MenuItem key={key} value={key}>
                {level.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Message"
            name="message"
            multiline
            rows={4}
            fullWidth
            required
            margin="normal"
            value={formData.message}
            onChange={handleChange}
            placeholder="Describe the situation in detail..."
          />

          <Button
            type="submit"
            variant="contained"
            color="error"
            size="large"
            fullWidth
            sx={{ mt: 3 }}
            disabled={isLoading || !canTriggerAlert || elderlyOptions.length === 0}
          >
            {!canTriggerAlert
              ? 'Verification Required'
              : elderlyOptions.length === 0
              ? 'No Elderly Profiles'
              : 'Trigger Emergency Alert'}
          </Button>
        </form>
      </Paper>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
        <DialogTitle>Confirm Emergency Alert</DialogTitle>
        <DialogContent>
          <Typography>
            This will send SMS alerts to all family members.
          </Typography>
          <Typography sx={{ mt: 2 }}>
            Are you sure you want to trigger this emergency alert?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            color="error"
            variant="contained"
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Trigger Alert'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
