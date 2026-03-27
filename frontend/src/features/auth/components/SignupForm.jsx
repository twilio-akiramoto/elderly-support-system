import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Link as MuiLink
} from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { useSignupMutation } from '../authApi';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../authSlice';

export default function SignupForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [validationError, setValidationError] = useState('');
  const [signup, { isLoading, error }] = useSignupMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setValidationError('');
  };

  const validateForm = () => {
    if (formData.password.length < 8) {
      setValidationError('Password must be at least 8 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setValidationError('Passwords do not match');
      return false;
    }
    if (formData.name.length < 2) {
      setValidationError('Name must be at least 2 characters');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const { confirmPassword, ...userData } = formData;
      const result = await signup(userData).unwrap();

      if (result.success) {
        // Auto-login after signup
        dispatch(setCredentials({
          user: result.user,
          tokens: { accessToken: null, refreshToken: null } // Will login properly later
        }));
        navigate('/verify-phone');
      }
    } catch (err) {
      console.error('Signup failed:', err);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
      <Typography variant="h4" component="h1" gutterBottom textAlign="center">
        Create Account
      </Typography>

      {(error || validationError) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {validationError || error.data?.error || 'Signup failed. Please try again.'}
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
        autoComplete="name"
        autoFocus
      />

      <TextField
        label="Email"
        name="email"
        type="email"
        fullWidth
        required
        margin="normal"
        value={formData.email}
        onChange={handleChange}
        autoComplete="email"
      />

      <TextField
        label="Phone Number"
        name="phone"
        type="tel"
        fullWidth
        required
        margin="normal"
        value={formData.phone}
        onChange={handleChange}
        autoComplete="tel"
        placeholder="+1 (555) 123-4567"
      />

      <TextField
        label="Password"
        name="password"
        type="password"
        fullWidth
        required
        margin="normal"
        value={formData.password}
        onChange={handleChange}
        autoComplete="new-password"
        helperText="Minimum 8 characters"
      />

      <TextField
        label="Confirm Password"
        name="confirmPassword"
        type="password"
        fullWidth
        required
        margin="normal"
        value={formData.confirmPassword}
        onChange={handleChange}
        autoComplete="new-password"
      />

      <Button
        type="submit"
        variant="contained"
        fullWidth
        size="large"
        disabled={isLoading}
        sx={{ mt: 3, mb: 2 }}
      >
        {isLoading ? <CircularProgress size={24} /> : 'Create Account'}
      </Button>

      <Box textAlign="center">
        <Typography variant="body2" color="text.secondary">
          Already have an account?{' '}
          <MuiLink component={Link} to="/login">
            Log in
          </MuiLink>
        </Typography>
      </Box>
    </Box>
  );
}
