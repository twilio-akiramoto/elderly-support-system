import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Button,
  CircularProgress,
  Alert
} from '@mui/material';
import { ALERT_TYPES, SEVERITY_LEVELS } from '../../../shared/utils/constants';
import { useAcknowledgeAlertMutation, useResolveAlertMutation } from '../alertsApi';

export default function ActiveAlertCard({ alert }) {
  const [timeAgo, setTimeAgo] = useState('');
  const [acknowledgeAlert, { isLoading: isAcknowledging }] = useAcknowledgeAlertMutation();
  const [resolveAlert, { isLoading: isResolving }] = useResolveAlertMutation();

  const alertType = ALERT_TYPES[alert.alertType] || ALERT_TYPES.OTHER;
  const severity = SEVERITY_LEVELS[alert.severity] || SEVERITY_LEVELS.MEDIUM;

  // Calculate time since triggered
  useEffect(() => {
    const updateTimeAgo = () => {
      const now = new Date();
      const triggered = new Date(alert.triggeredAt);
      const diffSeconds = Math.floor((now - triggered) / 1000);

      if (diffSeconds < 60) {
        setTimeAgo(`${diffSeconds} seconds ago`);
      } else if (diffSeconds < 3600) {
        const minutes = Math.floor(diffSeconds / 60);
        setTimeAgo(`${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`);
      } else {
        const hours = Math.floor(diffSeconds / 3600);
        setTimeAgo(`${hours} ${hours === 1 ? 'hour' : 'hours'} ago`);
      }
    };

    updateTimeAgo();
    const interval = setInterval(updateTimeAgo, 1000);
    return () => clearInterval(interval);
  }, [alert.triggeredAt]);

  const handleAcknowledge = async () => {
    try {
      await acknowledgeAlert(alert.id).unwrap();
    } catch (err) {
      console.error('Failed to acknowledge alert:', err);
    }
  };

  const handleResolve = async () => {
    try {
      await resolveAlert(alert.id).unwrap();
    } catch (err) {
      console.error('Failed to resolve alert:', err);
    }
  };

  const isAcknowledged = alert.acknowledged;
  const borderColor = isAcknowledged ? '#4caf50' : '#d32f2f';

  return (
    <Card
      sx={{
        border: 3,
        borderColor: borderColor,
        mb: 2
      }}
    >
      <CardContent>
        {/* Alert Type and Severity */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Typography variant="h4">{alertType.icon}</Typography>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h5" sx={{ color: alertType.color }}>
              {alertType.label}
            </Typography>
            <Chip
              label={severity.label}
              size="small"
              sx={{
                bgcolor: severity.color,
                color: 'white',
                mt: 0.5
              }}
            />
          </Box>
        </Box>

        {/* Elderly Name */}
        <Typography variant="h6" gutterBottom>
          {alert.elderlyName}
        </Typography>

        {/* Message */}
        <Typography variant="body1" sx={{ mb: 2 }}>
          {alert.message}
        </Typography>

        {/* Metadata */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Triggered by: {alert.triggeredByName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {timeAgo}
          </Typography>
        </Box>

        {/* Acknowledgment Status */}
        {isAcknowledged && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Acknowledged by {alert.acknowledgedByName} at{' '}
            {new Date(alert.acknowledgedAt).toLocaleTimeString()}
          </Alert>
        )}

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          {!isAcknowledged ? (
            <Button
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              onClick={handleAcknowledge}
              disabled={isAcknowledging}
            >
              {isAcknowledging ? <CircularProgress size={24} /> : 'Acknowledge Alert'}
            </Button>
          ) : (
            <Button
              variant="contained"
              color="success"
              size="large"
              fullWidth
              onClick={handleResolve}
              disabled={isResolving}
            >
              {isResolving ? <CircularProgress size={24} /> : 'Mark as Resolved'}
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
