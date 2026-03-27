import React from 'react';
import {
  Box,
  Button,
  Typography,
  Alert,
  CircularProgress
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useNavigate } from 'react-router-dom';
import { useConfirmOptInMutation } from '../authApi';
import { useDispatch } from 'react-redux';
import { updateUser } from '../authSlice';

export default function SmsOptInPrompt() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [confirmOptIn, { isLoading, error }] = useConfirmOptInMutation();

  const handleConfirm = async () => {
    try {
      const result = await confirmOptIn().unwrap();
      if (result.success) {
        dispatch(updateUser({ smsOptIn: true }));
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Opt-in confirmation failed:', err);
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box textAlign="center" sx={{ mb: 3 }}>
        <CheckCircleIcon color="success" sx={{ fontSize: 64, mb: 2 }} />
        <Typography variant="h4" component="h1" gutterBottom>
          Phone Verified!
        </Typography>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body1" gutterBottom>
          <strong>One more step:</strong> To receive emergency alerts, we need your permission to send you text messages.
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          Check your phone for an SMS from our system. Reply <strong>YES</strong> to confirm.
        </Typography>
      </Alert>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.data?.error || 'Failed to confirm opt-in. Please try again.'}
        </Alert>
      )}

      <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 3 }}>
        After replying YES to the text message, click the button below:
      </Typography>

      <Button
        variant="contained"
        fullWidth
        size="large"
        onClick={handleConfirm}
        disabled={isLoading}
      >
        {isLoading ? <CircularProgress size={24} /> : "I've Confirmed"}
      </Button>
    </Box>
  );
}
