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
  Box
} from '@mui/material';
import { useSelector } from 'react-redux';
import { useCreateEventMutation } from '../eventsApi';
import { useGetFamiliesQuery } from '../../families/familiesApi';

export default function CreateEventDialog({ open, onClose }) {
  const [formData, setFormData] = useState({
    elderlyId: '',
    title: '',
    description: '',
    eventDate: '',
    eventTime: '',
    location: '',
    totalBudget: ''
  });
  const [validationError, setValidationError] = useState('');
  const [elderlyOptions, setElderlyOptions] = useState([]);
  const [loadingElderly, setLoadingElderly] = useState(false);

  const accessToken = useSelector(state => state.auth.tokens?.accessToken);
  const [createEvent, { isLoading, error }] = useCreateEventMutation();
  const { data: familiesData } = useGetFamiliesQuery();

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

    if (open) {
      fetchElderlyProfiles();
    }
  }, [families.length, accessToken, open]);

  const handleClose = () => {
    setFormData({
      elderlyId: '',
      title: '',
      description: '',
      eventDate: '',
      eventTime: '',
      location: '',
      totalBudget: ''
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.elderlyId) {
      setValidationError('Please select an elderly person');
      return;
    }

    if (!formData.title.trim()) {
      setValidationError('Please enter an event title');
      return;
    }

    if (!formData.eventDate) {
      setValidationError('Please select an event date');
      return;
    }

    try {
      const result = await createEvent({
        elderlyId: parseInt(formData.elderlyId),
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        eventDate: formData.eventDate,
        eventTime: formData.eventTime || null,
        location: formData.location.trim() || null,
        totalBudget: formData.totalBudget ? parseFloat(formData.totalBudget) : 0
      }).unwrap();

      if (result.success) {
        handleClose();
      }
    } catch (err) {
      console.error('Failed to create event:', err);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Create Event</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {(error || validationError) && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {validationError || error.data?.error || 'Failed to create event'}
            </Alert>
          )}

          {loadingElderly ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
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
                label="Event Title"
                name="title"
                fullWidth
                required
                margin="normal"
                value={formData.title}
                onChange={handleChange}
                placeholder="Birthday celebration, family dinner, etc."
              />

              <TextField
                label="Description"
                name="description"
                multiline
                rows={3}
                fullWidth
                margin="normal"
                value={formData.description}
                onChange={handleChange}
                placeholder="Event details and any special notes..."
              />

              <TextField
                label="Event Date"
                name="eventDate"
                type="date"
                fullWidth
                required
                margin="normal"
                value={formData.eventDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />

              <TextField
                label="Event Time"
                name="eventTime"
                type="time"
                fullWidth
                margin="normal"
                value={formData.eventTime}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />

              <TextField
                label="Location"
                name="location"
                fullWidth
                margin="normal"
                value={formData.location}
                onChange={handleChange}
                placeholder="Address or venue name"
              />

              <TextField
                label="Budget (optional)"
                name="totalBudget"
                type="number"
                fullWidth
                margin="normal"
                value={formData.totalBudget}
                onChange={handleChange}
                InputProps={{
                  startAdornment: '$'
                }}
              />
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isLoading || loadingElderly}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Create Event'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
