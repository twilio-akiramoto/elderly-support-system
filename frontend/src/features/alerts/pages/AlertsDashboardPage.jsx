import React from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Divider,
  Button,
  Chip
} from '@mui/material';
import { Link } from 'react-router-dom';
import {
  NotificationsActive as NotificationsActiveIcon,
  VolumeUp as VolumeUpIcon
} from '@mui/icons-material';
import { useGetActiveAlertsQuery, useGetAllAlertHistoryQuery } from '../alertsApi';
import ActiveAlertCard from '../components/ActiveAlertCard';
import AlertHistoryTimeline from '../components/AlertHistoryTimeline';
import { useAlertNotifications } from '../../../shared/hooks/useAlertNotifications';

export default function AlertsDashboardPage() {
  const { data, isLoading, error } = useGetActiveAlertsQuery(undefined, {
    pollingInterval: 15000,  // Poll every 15 seconds
    skipPollingIfUnfocused: true,  // Pause when tab hidden
    refetchOnMountOrArgChange: true
  });

  const { data: historyData, isLoading: isLoadingHistory } = useGetAllAlertHistoryQuery(50);

  const activeAlerts = data?.alerts || [];
  const alertHistory = historyData?.alerts || [];

  // Enable alert notifications (sound + browser notifications)
  const { notificationPermission, requestNotificationPermission } = useAlertNotifications(
    activeAlerts,
    true
  );

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        {error.data?.error || 'Failed to load alerts'}
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">
          Emergency Alerts
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip
            icon={<VolumeUpIcon />}
            label="Sound Enabled"
            size="small"
            color="primary"
            variant="outlined"
          />
          <Chip
            icon={<NotificationsActiveIcon />}
            label={notificationPermission === 'granted' ? 'Notifications On' : 'Notifications Off'}
            size="small"
            color={notificationPermission === 'granted' ? 'success' : 'default'}
            variant="outlined"
          />
        </Box>
      </Box>

      {notificationPermission === 'default' && (
        <Alert
          severity="warning"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={requestNotificationPermission}>
              Enable
            </Button>
          }
        >
          Enable browser notifications to receive emergency alerts even when this tab is in the background.
        </Alert>
      )}

      <Alert severity="info" sx={{ mb: 2 }}>
        All family members (Admin, Caregiver, and Supporter) can view, acknowledge, and resolve alerts.
        Alerts auto-refresh every 15 seconds.
      </Alert>

      {/* Active Alerts Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ mt: 3 }}>
          Active Alerts
        </Typography>

        {activeAlerts.length === 0 ? (
          <Box>
            <Alert severity="success" sx={{ mb: 2 }}>
              All Clear - No Active Alerts
            </Alert>
            <Button
              component={Link}
              to="/alerts/trigger"
              variant="contained"
              color="error"
            >
              Trigger New Alert
            </Button>
          </Box>
        ) : (
          <Box>
            {activeAlerts.map((alert) => (
              <ActiveAlertCard key={alert.id} alert={alert} />
            ))}
          </Box>
        )}
      </Box>

      <Divider sx={{ my: 4 }} />

      {/* Alert History Section */}
      <Box>
        <Typography variant="h5" gutterBottom>
          Alert History (Last 50 alerts)
        </Typography>
        {isLoadingHistory ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <AlertHistoryTimeline alerts={alertHistory} />
        )}
      </Box>
    </Box>
  );
}
