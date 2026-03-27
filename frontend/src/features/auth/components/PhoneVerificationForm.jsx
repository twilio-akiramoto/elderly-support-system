import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useSendVerificationMutation, useCheckVerificationMutation } from '../authApi';
import { updateUser } from '../authSlice';

export default function PhoneVerificationForm() {
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const user = useSelector(state => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [sendVerification, { isLoading: isSending, error: sendError }] = useSendVerificationMutation();
  const [checkVerification, { isLoading: isChecking, error: checkError }] = useCheckVerificationMutation();

  const maskPhone = (phone) => {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    return `+1 (${cleaned.slice(1, 4)}) ***-${cleaned.slice(-4)}`;
  };

  const handleSendCode = async () => {
    try {
      const result = await sendVerification().unwrap();
      if (result.success) {
        setCodeSent(true);
      }
    } catch (err) {
      console.error('Failed to send code:', err);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    try {
      const result = await checkVerification(code).unwrap();
      if (result.success) {
        dispatch(updateUser({ phoneVerified: true }));
        navigate('/opt-in');
      }
    } catch (err) {
      console.error('Verification failed:', err);
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" component="h1" gutterBottom textAlign="center">
        Verify Your Phone
      </Typography>

      <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mb: 3 }}>
        We'll send a verification code to{' '}
        <strong>{maskPhone(user?.phone)}</strong>
      </Typography>

      {(sendError || checkError) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {sendError?.data?.error || checkError?.data?.error || 'Verification failed. Please try again.'}
        </Alert>
      )}

      {!codeSent ? (
        <Button
          variant="contained"
          fullWidth
          size="large"
          onClick={handleSendCode}
          disabled={isSending}
          sx={{ mb: 2 }}
        >
          {isSending ? <CircularProgress size={24} /> : 'Send Verification Code'}
        </Button>
      ) : (
        <>
          <Alert severity="info" sx={{ mb: 2 }}>
            Code sent! Check your phone for a 6-digit verification code.
          </Alert>

          <Box component="form" onSubmit={handleVerify}>
            <TextField
              label="Verification Code"
              fullWidth
              required
              margin="normal"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              inputProps={{ maxLength: 6, pattern: '[0-9]{6}' }}
              autoFocus
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={isChecking || code.length !== 6}
              sx={{ mt: 3, mb: 2 }}
            >
              {isChecking ? <CircularProgress size={24} /> : 'Verify Code'}
            </Button>

            <Button
              variant="text"
              fullWidth
              onClick={handleSendCode}
              disabled={isSending}
            >
              Resend Code
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
}
