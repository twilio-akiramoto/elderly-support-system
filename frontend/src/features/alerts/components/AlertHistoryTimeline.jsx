import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Divider,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import {
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  AccessTime as TimeIcon
} from '@mui/icons-material';

const SEVERITY_COLORS = {
  LOW: 'info',
  MEDIUM: 'warning',
  HIGH: 'error',
  EMERGENCY: 'error'
};

const ALERT_TYPE_LABELS = {
  FALL: '🚨 Fall Detected',
  MEDICAL: '🏥 Medical Emergency',
  HELP: '🆘 Help Needed',
  WELLNESS: '💚 Wellness Check',
  OTHER: '⚠️ Alert'
};

export default function AlertHistoryTimeline({ alerts }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const getResponseTime = (triggeredAt, acknowledgedAt) => {
    if (!acknowledgedAt) return null;
    const diff = new Date(acknowledgedAt) - new Date(triggeredAt);
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    if (minutes === 0) {
      return `${seconds}s`;
    }
    return `${minutes}m ${seconds}s`;
  };

  if (alerts.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          No alert history yet
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      {alerts.map((alert) => {
        const responseTime = getResponseTime(alert.triggered_at, alert.acknowledged_at);
        const isResolved = alert.resolved === 1;
        const isAcknowledged = alert.acknowledged === 1;

        return (
          <Card key={alert.id} sx={{ mb: 2, borderLeft: 4, borderColor: `${SEVERITY_COLORS[alert.severity]}.main` }}>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12} md={2}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <TimeIcon fontSize="small" color="action" />
                    <Typography variant="body2" fontWeight="medium">
                      {formatDate(alert.triggered_at)}
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {formatTime(alert.triggered_at)}
                  </Typography>
                </Grid>

                <Grid item xs={12} md={10}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" component="div">
                      {ALERT_TYPE_LABELS[alert.alert_type] || alert.alert_type}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Chip
                        label={alert.severity}
                        color={SEVERITY_COLORS[alert.severity]}
                        size="small"
                      />
                      {isResolved && (
                        <Chip
                          icon={<CheckIcon />}
                          label="Resolved"
                          color="success"
                          size="small"
                        />
                      )}
                    </Box>
                  </Box>

                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    For: <strong>{alert.elderlyName}</strong>
                  </Typography>

                  <Typography variant="body1" sx={{ mb: 1.5 }}>
                    {alert.message}
                  </Typography>

                  <Divider sx={{ my: 1.5 }} />

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    {isAcknowledged && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckIcon fontSize="small" color="success" />
                        <Typography variant="body2" color="text.secondary">
                          Acknowledged by <strong>{alert.acknowledgedByName}</strong>
                          {responseTime && (
                            <Typography component="span" variant="caption" sx={{ ml: 1, color: 'success.main' }}>
                              ({responseTime} response time)
                            </Typography>
                          )}
                        </Typography>
                      </Box>
                    )}

                    {!isAcknowledged && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CancelIcon fontSize="small" color="error" />
                        <Typography variant="body2" color="error">
                          Never acknowledged
                        </Typography>
                      </Box>
                    )}

                    {alert.escalated_to_voice === 1 && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <WarningIcon fontSize="small" color="warning" />
                        <Typography variant="body2" color="warning.main">
                          Escalated to voice calls
                        </Typography>
                      </Box>
                    )}

                    {isResolved && (
                      <Typography variant="body2" color="text.secondary">
                        Resolved at {formatTime(alert.resolved_at)}
                      </Typography>
                    )}

                    {alert.notificationCount > 0 && (
                      <Typography variant="caption" color="text.secondary">
                        {alert.notificationCount} notification(s) sent
                      </Typography>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        );
      })}
    </Box>
  );
}
