import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Grid,
  List,
  ListItem,
  ListItemText,
  Divider,
  IconButton
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  CalendarToday as CalendarIcon,
  LocationOn as LocationIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { useGetEventDetailsQuery } from '../eventsApi';
import { useAuth } from '../../../shared/hooks/useAuth';
import FoodCoordinationTab from '../components/FoodCoordinationTab';
import ExpensesTab from '../components/ExpensesTab';

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function EventDetailsPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState(0);
  const { user } = useAuth();

  const { data, isLoading, error } = useGetEventDetailsQuery(eventId);
  const event = data?.event;

  // Check if user is creator or admin
  const isCreatorOrAdmin = event && (
    event.created_by === user?.userId ||
    event.userRole === 'ADMIN'
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getRsvpStatusColor = (status) => {
    switch (status) {
      case 'ATTENDING':
        return 'success';
      case 'NOT_ATTENDING':
        return 'error';
      case 'MAYBE':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !event) {
    return (
      <Box>
        <Alert severity="error">
          Failed to load event details. Please try again.
        </Alert>
        <Button onClick={() => navigate('/events')} sx={{ mt: 2 }}>
          Back to Events
        </Button>
      </Box>
    );
  }

  const attendingCount = event.rsvps?.filter(r => r.status === 'ATTENDING').length || 0;
  const maybeCount = event.rsvps?.filter(r => r.status === 'MAYBE').length || 0;
  const notAttendingCount = event.rsvps?.filter(r => r.status === 'NOT_ATTENDING').length || 0;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/events')} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          {event.title}
        </Typography>
        <Chip label={event.status} color={event.status === 'ACTIVE' ? 'success' : 'default'} />
      </Box>

      {/* Event Info Card */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <CalendarIcon sx={{ mr: 1 }} color="action" />
              <Typography variant="body1">
                {formatDate(event.event_date)}
              </Typography>
            </Box>

            {event.event_time && (
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TimeIcon sx={{ mr: 1 }} color="action" />
                <Typography variant="body1">{event.event_time}</Typography>
              </Box>
            )}

            {event.location && (
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <LocationIcon sx={{ mr: 1 }} color="action" />
                <Typography variant="body1">{event.location}</Typography>
              </Box>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <PersonIcon sx={{ mr: 1 }} color="action" />
              <Typography variant="body1">
                For: {event.elderlyName}
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            {event.description && (
              <Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1">{event.description}</Typography>
              </Box>
            )}

            {event.total_budget > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Budget
                </Typography>
                <Typography variant="body1">
                  ${event.total_budget.toFixed(2)}
                </Typography>
              </Box>
            )}
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        <Typography variant="caption" color="text.secondary">
          Created by {event.createdByName}
        </Typography>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={currentTab} onChange={(e, newValue) => setCurrentTab(newValue)}>
          <Tab label="Overview" />
          <Tab label="RSVPs" />
          <Tab label="Food Coordination" />
          <Tab label="Expenses" />
        </Tabs>
      </Paper>

      {/* Overview Tab */}
      <TabPanel value={currentTab} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h3" color="success.main">
                {attendingCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Attending
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h3" color="warning.main">
                {maybeCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Maybe
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h3" color="error.main">
                {notAttendingCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Not Attending
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </TabPanel>

      {/* RSVPs Tab */}
      <TabPanel value={currentTab} index={1}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            RSVP Responses
          </Typography>

          {!event.rsvps || event.rsvps.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
              No RSVPs yet
            </Typography>
          ) : (
            <List>
              {event.rsvps.map((rsvp, index) => (
                <React.Fragment key={rsvp.id}>
                  {index > 0 && <Divider />}
                  <ListItem>
                    <ListItemText
                      primary={rsvp.userName}
                      secondary={new Date(rsvp.rsvp_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    />
                    <Chip
                      label={rsvp.status}
                      color={getRsvpStatusColor(rsvp.status)}
                      size="small"
                    />
                  </ListItem>
                </React.Fragment>
              ))}
            </List>
          )}
        </Paper>
      </TabPanel>

      {/* Food Coordination Tab */}
      <TabPanel value={currentTab} index={2}>
        <FoodCoordinationTab
          eventId={eventId}
          isCreatorOrAdmin={isCreatorOrAdmin}
        />
      </TabPanel>

      {/* Expenses Tab */}
      <TabPanel value={currentTab} index={3}>
        <ExpensesTab
          eventId={eventId}
          isCreatorOrAdmin={isCreatorOrAdmin}
        />
      </TabPanel>
    </Box>
  );
}
