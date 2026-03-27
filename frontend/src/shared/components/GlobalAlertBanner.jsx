import React from 'react';
import { Alert, AlertTitle, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useGetActiveAlertsQuery } from '../../features/alerts/alertsApi';
import { useAlertNotifications } from '../hooks/useAlertNotifications';

export default function GlobalAlertBanner() {
  const navigate = useNavigate();
  const { data } = useGetActiveAlertsQuery(undefined, {
    pollingInterval: 15000,
    skipPollingIfUnfocused: true
  });

  const activeAlerts = data?.alerts || [];

  // Enable notifications globally
  useAlertNotifications(activeAlerts, true);

  if (activeAlerts.length === 0) {
    return null;
  }

  return (
    <Alert
      severity="error"
      sx={{
        borderRadius: 0,
        position: 'sticky',
        top: 0,
        zIndex: 1200,
        '& .MuiAlert-message': {
          width: '100%'
        }
      }}
      action={
        <Button
          color="inherit"
          size="small"
          onClick={() => navigate('/alerts')}
        >
          View Details
        </Button>
      }
    >
      <AlertTitle sx={{ mb: 0 }}>
        🚨 {activeAlerts.length} Active Emergency {activeAlerts.length === 1 ? 'Alert' : 'Alerts'}
      </AlertTitle>
      <Box sx={{ mt: 0.5 }}>
        {activeAlerts.slice(0, 2).map(alert => (
          <Box key={alert.id} sx={{ fontSize: '0.875rem' }}>
            {alert.alert_type}: {alert.message}
          </Box>
        ))}
        {activeAlerts.length > 2 && (
          <Box sx={{ fontSize: '0.875rem', mt: 0.5, fontStyle: 'italic' }}>
            +{activeAlerts.length - 2} more
          </Box>
        )}
      </Box>
    </Alert>
  );
}
