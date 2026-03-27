import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Alert,
  CircularProgress
} from '@mui/material';
import { useCreateFamilyMutation } from '../familiesApi';
import { useNavigate } from 'react-router-dom';

export default function CreateFamilyDialog({ open, onClose }) {
  const [name, setName] = useState('');
  const [validationError, setValidationError] = useState('');
  const [createFamily, { isLoading, error }] = useCreateFamilyMutation();
  const navigate = useNavigate();

  const handleClose = () => {
    setName('');
    setValidationError('');
    onClose();
  };

  const validateName = (value) => {
    if (value.length < 2) {
      setValidationError('Family name must be at least 2 characters');
      return false;
    }
    if (value.length > 100) {
      setValidationError('Family name must be less than 100 characters');
      return false;
    }
    setValidationError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateName(name)) {
      return;
    }

    try {
      const result = await createFamily(name).unwrap();

      if (result.success) {
        handleClose();
        navigate(`/families/${result.family.id}`);
      }
    } catch (err) {
      console.error('Failed to create family:', err);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Create Family</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {(error || validationError) && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {validationError || error.data?.error || 'Failed to create family'}
            </Alert>
          )}

          <TextField
            label="Family Name"
            fullWidth
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (validationError) validateName(e.target.value);
            }}
            helperText="2-100 characters"
            autoFocus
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
            {isLoading ? <CircularProgress size={24} /> : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
