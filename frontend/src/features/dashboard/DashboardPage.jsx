import React from 'react';
import { Box, Typography, Paper, Grid, Button, Card, CardContent, Chip, Divider } from '@mui/material';
import { Link } from 'react-router-dom';
import { CalendarToday, Event, AssignmentTurnedIn } from '@mui/icons-material';
import { useAuth } from '../../shared/hooks/useAuth';
import { useGetFamiliesQuery } from '../families/familiesApi';
import { useGetActiveAlertsQuery } from '../alerts/alertsApi';
import { useGetVisitsQuery } from '../visits/visitsApi';
import { useGetEventsQuery } from '../events/eventsApi';

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: familiesData } = useGetFamiliesQuery();
  const families = familiesData?.families || [];

  const { data: alertsData } = useGetActiveAlertsQuery(undefined, {
    pollingInterval: 15000
  });
  const activeAlerts = alertsData?.alerts || [];

  // Get upcoming visits (next 7 days)
  const today = new Date().toISOString().split('T')[0];
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const { data: visitsData } = useGetVisitsQuery({
    startDate: today,
    endDate: nextWeek
  });
  const upcomingVisits = (visitsData?.visits || [])
    .filter(v => v.status !== 'CANCELLED' && v.status !== 'COMPLETED')
    .slice(0, 3);

  // Get upcoming events (next 30 days)
  const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const { data: eventsData } = useGetEventsQuery({
    startDate: today,
    endDate: nextMonth
  });
  const upcomingEvents = (eventsData?.events || [])
    .filter(e => e.status !== 'CANCELLED' && e.status !== 'COMPLETED')
    .slice(0, 3);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Welcome, {user?.name}!
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Account Status
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Email: {user?.email}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Phone Verified: {user?.phoneVerified ? '✓ Yes' : '✗ No'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              SMS Alerts: {user?.smsOptIn ? '✓ Enabled' : '✗ Disabled'}
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Families
            </Typography>
            {families.length === 0 ? (
              <>
                <Typography variant="body2" color="text.secondary">
                  No families yet. Create one to get started!
                </Typography>
                <Button
                  component={Link}
                  to="/families"
                  variant="contained"
                  size="small"
                  sx={{ mt: 2 }}
                >
                  Create Family
                </Button>
              </>
            ) : (
              <>
                <Typography variant="h4" gutterBottom>
                  {families.length}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {families.length === 1 ? 'Family' : 'Families'}
                </Typography>
                <Button
                  component={Link}
                  to="/families"
                  variant="outlined"
                  size="small"
                  sx={{ mt: 1 }}
                >
                  View All
                </Button>
              </>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Active Alerts
            </Typography>
            {activeAlerts.length === 0 ? (
              <>
                <Typography variant="body2" color="text.secondary">
                  No active alerts
                </Typography>
                <Button
                  component={Link}
                  to="/alerts/trigger"
                  variant="outlined"
                  size="small"
                  color="error"
                  sx={{ mt: 2 }}
                >
                  Trigger Alert
                </Button>
              </>
            ) : (
              <>
                <Typography variant="h4" gutterBottom color="error">
                  {activeAlerts.length}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {activeAlerts.length === 1 ? 'Active Alert' : 'Active Alerts'}
                </Typography>
                <Button
                  component={Link}
                  to="/alerts"
                  variant="contained"
                  color="error"
                  size="small"
                  sx={{ mt: 1 }}
                >
                  View Alerts
                </Button>
              </>
            )}
          </Paper>
        </Grid>

        {/* Upcoming Visits Widget */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <CalendarToday sx={{ mr: 1 }} color="primary" />
              <Typography variant="h6">Upcoming Visits</Typography>
            </Box>
            {upcomingVisits.length === 0 ? (
              <>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  No visits scheduled in the next 7 days
                </Typography>
                <Button
                  component={Link}
                  to="/visits"
                  variant="outlined"
                  size="small"
                >
                  View All Visits
                </Button>
              </>
            ) : (
              <>
                {upcomingVisits.map((visit, index) => (
                  <Box key={visit.id}>
                    {index > 0 && <Divider sx={{ my: 1.5 }} />}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box>
                        <Typography variant="body1" fontWeight="medium">
                          {visit.elderlyName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(visit.scheduled_date)}
                        </Typography>
                      </Box>
                      <Chip
                        label={visit.status}
                        size="small"
                        color={visit.status === 'ASSIGNED' ? 'success' : 'default'}
                      />
                    </Box>
                  </Box>
                ))}
                <Button
                  component={Link}
                  to="/visits"
                  variant="text"
                  size="small"
                  sx={{ mt: 2 }}
                >
                  View All →
                </Button>
              </>
            )}
          </Paper>
        </Grid>

        {/* Upcoming Events Widget */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Event sx={{ mr: 1 }} color="secondary" />
              <Typography variant="h6">Upcoming Events</Typography>
            </Box>
            {upcomingEvents.length === 0 ? (
              <>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  No events scheduled in the next 30 days
                </Typography>
                <Button
                  component={Link}
                  to="/events"
                  variant="outlined"
                  size="small"
                >
                  View All Events
                </Button>
              </>
            ) : (
              <>
                {upcomingEvents.map((event, index) => (
                  <Box key={event.id}>
                    {index > 0 && <Divider sx={{ my: 1.5 }} />}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box>
                        <Typography variant="body1" fontWeight="medium">
                          {event.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(event.event_date)} • {event.attendingCount || 0} attending
                        </Typography>
                      </Box>
                      <Chip
                        label={event.userRsvpStatus || 'No RSVP'}
                        size="small"
                        color={event.userRsvpStatus === 'ATTENDING' ? 'success' : 'default'}
                      />
                    </Box>
                  </Box>
                ))}
                <Button
                  component={Link}
                  to="/events"
                  variant="text"
                  size="small"
                  sx={{ mt: 2 }}
                >
                  View All →
                </Button>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
