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
import { useCreateVisitMutation } from '../visitsApi';
import { useGetFamiliesQuery } from '../../families/familiesApi';

export default function CreateVisitDialog({ open, onClose }) {
  const [formData, setFormData] = useState({
    elderlyId: '',
    scheduledDate: '',
    notes: ''
  });
  const [validationError, setValidationError] = useState('');
  const [elderlyOptions, setElderlyOptions] = useState([]);
  const [loadingElderly, setLoadingElderly] = useState(false);

  const accessToken = useSelector(state => state.auth.tokens?.accessToken);
  const [createVisit, { isLoading, error }] = useCreateVisitMutation();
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
    setFormData({ elderlyId: '', scheduledDate: '', notes: '' });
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

    if (!formData.scheduledDate) {
      setValidationError('Please select a date and time');
      return;
    }

    try {
      const result = await createVisit({
        elderlyId: parseInt(formData.elderlyId),
        scheduledDate: formData.scheduledDate,
        notes: formData.notes.trim() || null
      }).unwrap();

      if (result.success) {
        handleClose();
      }
    } catch (err) {
      console.error('Failed to create visit:', err);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Create Visit Slot</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {(error || validationError) && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {validationError || error.data?.error || 'Failed to create visit'}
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
                label="Date and Time"
                name="scheduledDate"
                type="datetime-local"
                fullWidth
                required
                margin="normal"
                value={formData.scheduledDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />

              <TextField
                label="Notes"
                name="notes"
                multiline
                rows={3}
                fullWidth
                margin="normal"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Any special instructions..."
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
            {isLoading ? <CircularProgress size={24} /> : 'Create Visit Slot'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
