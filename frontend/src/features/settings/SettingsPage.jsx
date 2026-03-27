import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  Switch,
  Divider,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Stack
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  VolumeUp as SoundIcon,
  Brightness4 as ThemeIcon
} from '@mui/icons-material';
import { useAlertNotifications } from '../../shared/hooks/useAlertNotifications';

export default function SettingsPage() {
  // These would normally be saved to user preferences in the backend
  const [browserNotifications, setBrowserNotifications] = useState(
    Notification.permission === 'granted'
  );
  const [soundAlerts, setSoundAlerts] = useState(
    localStorage.getItem('soundAlerts') !== 'false'
  );
  const [alertPollingEnabled, setAlertPollingEnabled] = useState(
    localStorage.getItem('alertPollingEnabled') !== 'false'
  );
  const [pollingInterval, setPollingInterval] = useState(
    localStorage.getItem('pollingInterval') || '15000'
  );

  const { testNotification, testSound } = useAlertNotifications([], false);

  const handleBrowserNotifications = async (enabled) => {
    if (enabled) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setBrowserNotifications(true);
      }
    } else {
      setBrowserNotifications(false);
    }
  };

  const handleSoundAlerts = (enabled) => {
    setSoundAlerts(enabled);
    localStorage.setItem('soundAlerts', enabled.toString());
  };

  const handleAlertPolling = (enabled) => {
    setAlertPollingEnabled(enabled);
    localStorage.setItem('alertPollingEnabled', enabled.toString());
  };

  const handlePollingIntervalChange = (interval) => {
    setPollingInterval(interval);
    localStorage.setItem('pollingInterval', interval);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>

      <Alert severity="info" sx={{ mt: 2, mb: 3 }}>
        Settings are saved locally in your browser. Some features may require a page refresh to take effect.
      </Alert>

      {/* Notification Settings */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <NotificationsIcon sx={{ mr: 1 }} color="primary" />
          <Typography variant="h6">Notification Preferences</Typography>
        </Box>

        <List>
          <ListItem>
            <ListItemText
              primary="Browser Notifications"
              secondary="Receive desktop notifications for emergency alerts"
            />
            <Stack direction="row" spacing={1} alignItems="center">
              {browserNotifications && (
                <Button size="small" variant="outlined" onClick={testNotification}>
                  Test
                </Button>
              )}
              <Switch
                checked={browserNotifications}
                onChange={(e) => handleBrowserNotifications(e.target.checked)}
              />
            </Stack>
          </ListItem>

          <Divider />

          <ListItem>
            <ListItemText
              primary="Sound Alerts"
              secondary="Play sound when emergency alerts are triggered (requires alert.mp3 in public/sounds/)"
            />
            <Stack direction="row" spacing={1} alignItems="center">
              {soundAlerts && (
                <Button size="small" variant="outlined" onClick={testSound}>
                  Test
                </Button>
              )}
              <Switch
                checked={soundAlerts}
                onChange={(e) => handleSoundAlerts(e.target.checked)}
              />
            </Stack>
          </ListItem>

          <Divider />

          <ListItem>
            <ListItemText
              primary="Auto-Refresh Alerts"
              secondary="Automatically check for new alerts in the background"
            />
            <Switch
              checked={alertPollingEnabled}
              onChange={(e) => handleAlertPolling(e.target.checked)}
            />
          </ListItem>

          {alertPollingEnabled && (
            <>
              <Divider />
              <ListItem>
                <ListItemText
                  primary="Alert Check Frequency"
                  secondary="How often to check for new alerts"
                />
                <FormControl sx={{ minWidth: 120 }} size="small">
                  <InputLabel>Interval</InputLabel>
                  <Select
                    value={pollingInterval}
                    label="Interval"
                    onChange={(e) => handlePollingIntervalChange(e.target.value)}
                  >
                    <MenuItem value="5000">5 seconds</MenuItem>
                    <MenuItem value="10000">10 seconds</MenuItem>
                    <MenuItem value="15000">15 seconds</MenuItem>
                    <MenuItem value="30000">30 seconds</MenuItem>
                    <MenuItem value="60000">1 minute</MenuItem>
                  </Select>
                </FormControl>
              </ListItem>
            </>
          )}
        </List>
      </Paper>

      {/* Appearance Settings */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <ThemeIcon sx={{ mr: 1 }} color="primary" />
          <Typography variant="h6">Appearance</Typography>
        </Box>

        <Alert severity="info">
          Theme customization coming soon! Currently using default Material-UI theme.
        </Alert>
      </Paper>

      {/* About Section */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          About
        </Typography>

        <List>
          <ListItem>
            <ListItemText
              primary="Version"
              secondary="1.0.0 (MVP)"
            />
          </ListItem>

          <Divider />

          <ListItem>
            <ListItemText
              primary="Application"
              secondary="Elderly Support System - Family Coordination Dashboard"
            />
          </ListItem>

          <Divider />

          <ListItem>
            <ListItemText
              primary="Built with"
              secondary="React 18, Material-UI, Redux Toolkit, RTK Query"
            />
          </ListItem>
        </List>
      </Paper>
    </Box>
  );
}
