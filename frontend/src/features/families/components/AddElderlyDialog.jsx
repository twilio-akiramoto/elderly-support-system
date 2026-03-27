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
  MenuItem
} from '@mui/material';
import { useAddElderlyMutation } from '../familiesApi';

const timezones = [
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Anchorage', label: 'Alaska Time (AKT)' },
  { value: 'Pacific/Honolulu', label: 'Hawaii Time (HT)' }
];

export default function AddElderlyDialog({ open, onClose, familyId }) {
  const [formData, setFormData] = useState({
    name: '',
    dateOfBirth: '',
    phone: '',
    timezone: 'America/Los_Angeles'
  });
  const [validationError, setValidationError] = useState('');
  const [addElderly, { isLoading, error }] = useAddElderlyMutation();

  const handleClose = () => {
    setFormData({
      name: '',
      dateOfBirth: '',
      phone: '',
      timezone: 'America/Los_Angeles'
    });
    setValidationError('');
    onClose();
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setValidationError('');
  };

  const validatePhone = (phone) => {
    if (!phone) return true; // Optional field
    // Allow format: +1234567890 or +1 (234) 567-8901
    const phoneRegex = /^\+\d{11}$/;
    const cleanedPhone = phone.replace(/[\s\-\(\)]/g, '');
    return phoneRegex.test(cleanedPhone);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate name
    if (formData.name.trim().length < 2) {
      setValidationError('Name must be at least 2 characters');
      return;
    }

    // Validate phone format if provided
    if (formData.phone && !validatePhone(formData.phone)) {
      setValidationError('Phone must be in format: +1234567890 or +1 (234) 567-8901');
      return;
    }

    try {
      // Convert empty strings to null for optional fields
      // Clean phone number to just digits with +
      let cleanedPhone = null;
      if (formData.phone) {
        cleanedPhone = formData.phone.replace(/[\s\-\(\)]/g, '');
      }

      const submitData = {
        familyId,
        name: formData.name.trim(),
        dateOfBirth: formData.dateOfBirth || null,
        phone: cleanedPhone,
        timezone: formData.timezone
      };

      const result = await addElderly(submitData).unwrap();

      if (result.success) {
        handleClose();
      }
    } catch (err) {
      console.error('Failed to add elderly profile:', err);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add Elderly Profile</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {(error || validationError) && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {validationError || error.data?.error || 'Failed to add elderly profile'}
            </Alert>
          )}

          <TextField
            label="Full Name"
            name="name"
            fullWidth
            required
            margin="normal"
            value={formData.name}
            onChange={handleChange}
            helperText="Full name of elderly family member"
            autoFocus
          />

          <TextField
            label="Date of Birth"
            name="dateOfBirth"
            type="date"
            fullWidth
            margin="normal"
            value={formData.dateOfBirth}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            helperText="Optional"
          />

          <TextField
            label="Phone Number"
            name="phone"
            type="tel"
            fullWidth
            margin="normal"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+1 (555) 123-4567"
            helperText="Optional - Format: +1234567890 or +1 (234) 567-8901"
          />

          <TextField
            label="Timezone"
            name="timezone"
            select
            fullWidth
            required
            margin="normal"
            value={formData.timezone}
            onChange={handleChange}
          >
            {timezones.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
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
            {isLoading ? <CircularProgress size={24} /> : 'Add Profile'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
