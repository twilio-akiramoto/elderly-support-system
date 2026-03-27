import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemText,
  Divider,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Alert
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Sms as SmsIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import { useAuth } from '../../shared/hooks/useAuth';
import { useGetFamiliesQuery } from '../families/familiesApi';
import {
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useUpdatePhoneMutation
} from '../auth/authApi';
import { useDispatch } from 'react-redux';
import { updateUser } from '../auth/authSlice';

export default function ProfilePage() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { data: familiesData } = useGetFamiliesQuery();
  const families = familiesData?.families || [];

  const [updateProfile] = useUpdateProfileMutation();
  const [changePassword] = useChangePasswordMutation();
  const [updatePhone] = useUpdatePhoneMutation();

  // Edit name dialog state
  const [nameDialogOpen, setNameDialogOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [nameError, setNameError] = useState('');

  // Change password dialog state
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Update phone dialog state
  const [phoneDialogOpen, setPhoneDialogOpen] = useState(false);
  const [newPhone, setNewPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const handleEditName = () => {
    setNewName(user?.name || '');
    setNameError('');
    setNameDialogOpen(true);
  };

  const handleSaveName = async () => {
    if (!newName || newName.trim().length < 2) {
      setNameError('Name must be at least 2 characters');
      return;
    }

    try {
      const result = await updateProfile(newName.trim()).unwrap();
      if (result.success) {
        dispatch(updateUser({ name: newName.trim() }));
        setNameDialogOpen(false);
      } else {
        setNameError(result.error || 'Failed to update name');
      }
    } catch (error) {
      setNameError(error.data?.error || 'Failed to update name');
    }
  };

  const handleEditPassword = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
    setPasswordDialogOpen(true);
  };

  const handleSavePassword = async () => {
    if (!currentPassword || !newPassword) {
      setPasswordError('All fields are required');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    try {
      const result = await changePassword({ currentPassword, newPassword }).unwrap();
      if (result.success) {
        setPasswordDialogOpen(false);
      } else {
        setPasswordError(result.error || 'Failed to change password');
      }
    } catch (error) {
      setPasswordError(error.data?.error || 'Failed to change password');
    }
  };

  const handleEditPhone = () => {
    setNewPhone(user?.phone || '');
    setPhoneError('');
    setPhoneDialogOpen(true);
  };

  const handleSavePhone = async () => {
    if (!newPhone) {
      setPhoneError('Phone number is required');
      return;
    }

    try {
      const result = await updatePhone(newPhone.trim()).unwrap();
      if (result.success) {
        dispatch(updateUser({ phone: newPhone.trim(), phoneVerified: false, smsOptIn: false }));
        setPhoneDialogOpen(false);
      } else {
        setPhoneError(result.error || 'Failed to update phone');
      }
    } catch (error) {
      setPhoneError(error.data?.error || 'Failed to update phone');
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        My Profile
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Account Information */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Account Information
            </Typography>

            <List>
              <ListItem>
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                  <EmailIcon sx={{ mr: 2 }} color="action" />
                  <ListItemText
                    primary="Name"
                    secondary={user?.name}
                  />
                  <IconButton size="small" onClick={handleEditName}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Box>
              </ListItem>

              <Divider />

              <ListItem>
                <EmailIcon sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="Email"
                  secondary={user?.email}
                />
              </ListItem>

              <Divider />

              <ListItem>
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                  <PhoneIcon sx={{ mr: 2 }} color="action" />
                  <ListItemText
                    primary="Phone Number"
                    secondary={user?.phone}
                  />
                  {user?.phoneVerified ? (
                    <Chip
                      icon={<CheckCircleIcon />}
                      label="Verified"
                      color="success"
                      size="small"
                      sx={{ mr: 1 }}
                    />
                  ) : (
                    <Chip
                      icon={<CancelIcon />}
                      label="Not Verified"
                      color="error"
                      size="small"
                      sx={{ mr: 1 }}
                    />
                  )}
                  <IconButton size="small" onClick={handleEditPhone}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Box>
              </ListItem>

              <Divider />

              <ListItem>
                <SmsIcon sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="SMS Alerts"
                  secondary={user?.smsOptIn ? 'Enabled - You will receive emergency alerts via SMS' : 'Disabled - You will not receive SMS alerts'}
                />
                {user?.smsOptIn ? (
                  <Chip
                    icon={<CheckCircleIcon />}
                    label="Enabled"
                    color="success"
                    size="small"
                  />
                ) : (
                  <Chip
                    icon={<CancelIcon />}
                    label="Disabled"
                    color="default"
                    size="small"
                  />
                )}
              </ListItem>
            </List>

            <Divider sx={{ my: 2 }} />

            <Button
              variant="outlined"
              color="primary"
              onClick={handleEditPassword}
              fullWidth
            >
              Change Password
            </Button>
          </Paper>
        </Grid>

        {/* Family Memberships */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Family Memberships
            </Typography>

            {families.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                You are not a member of any families yet.
              </Typography>
            ) : (
              <List>
                {families.map((family, index) => (
                  <React.Fragment key={family.id}>
                    {index > 0 && <Divider />}
                    <ListItem>
                      <ListItemText
                        primary={family.name}
                        secondary={`${family.memberCount} members • ${family.elderlyCount} elderly profiles`}
                      />
                      <Chip
                        label={family.role}
                        color={family.role === 'ADMIN' ? 'primary' : family.role === 'CAREGIVER' ? 'secondary' : 'default'}
                        size="small"
                      />
                    </ListItem>
                  </React.Fragment>
                ))}
              </List>
            )}
          </Paper>
        </Grid>

        {/* Account Stats */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Account Activity
            </Typography>

            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" color="primary">
                    {families.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {families.length === 1 ? 'Family' : 'Families'}
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" color="primary">
                    {families.reduce((sum, f) => sum + f.memberCount, 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Family Members
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" color="primary">
                    {families.reduce((sum, f) => sum + f.elderlyCount, 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Elderly Profiles
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      {/* Edit Name Dialog */}
      <Dialog open={nameDialogOpen} onClose={() => setNameDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Name</DialogTitle>
        <DialogContent>
          {nameError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {nameError}
            </Alert>
          )}
          <TextField
            label="Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            fullWidth
            margin="normal"
            autoFocus
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNameDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveName} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={passwordDialogOpen} onClose={() => setPasswordDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent>
          {passwordError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {passwordError}
            </Alert>
          )}
          <TextField
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            fullWidth
            margin="normal"
            autoFocus
          />
          <TextField
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            fullWidth
            margin="normal"
            helperText="Must be at least 8 characters"
          />
          <TextField
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            fullWidth
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPasswordDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSavePassword} variant="contained">Change Password</Button>
        </DialogActions>
      </Dialog>

      {/* Update Phone Dialog */}
      <Dialog open={phoneDialogOpen} onClose={() => setPhoneDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Phone Number</DialogTitle>
        <DialogContent>
          {phoneError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {phoneError}
            </Alert>
          )}
          <Alert severity="warning" sx={{ mb: 2 }}>
            Changing your phone number will reset your verification status. You'll need to verify the new number.
          </Alert>
          <TextField
            label="Phone Number"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            fullWidth
            margin="normal"
            placeholder="+1234567890"
            autoFocus
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPhoneDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSavePhone} variant="contained">Update Phone</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
