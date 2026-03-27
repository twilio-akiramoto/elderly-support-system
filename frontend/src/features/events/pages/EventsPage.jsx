import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import {
  useGetEventsQuery,
  useUpdateRsvpMutation
} from '../eventsApi';
import EventCard from '../components/EventCard';
import CreateEventDialog from '../components/CreateEventDialog';

export default function EventsPage() {
  const [currentTab, setCurrentTab] = useState(0);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [rsvpDialogOpen, setRsvpDialogOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [rsvpStatus, setRsvpStatus] = useState('MAYBE');

  const today = new Date().toISOString().split('T')[0];

  // Determine query parameters based on tab
  const getQueryParams = () => {
    switch (currentTab) {
      case 1: // Upcoming
        return { startDate: today };
      case 2: // Past
        return { endDate: today };
      default: // All
        return {};
    }
  };

  const { data, isLoading, error } = useGetEventsQuery(getQueryParams());
  const [updateRsvp] = useUpdateRsvpMutation();

  const events = data?.events || [];

  const handleOpenRsvpDialog = (eventId) => {
    setSelectedEventId(eventId);
    const event = events.find(e => e.id === eventId);
    setRsvpStatus(event?.userRsvpStatus || 'MAYBE');
    setRsvpDialogOpen(true);
  };

  const handleSubmitRsvp = async () => {
    if (!selectedEventId) return;

    try {
      await updateRsvp({
        eventId: selectedEventId,
        status: rsvpStatus
      }).unwrap();
      setRsvpDialogOpen(false);
    } catch (err) {
      console.error('Failed to update RSVP:', err);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Event Planning</Typography>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Coordinate family gatherings and celebrations. Create events, track RSVPs, and plan together.
      </Alert>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={currentTab} onChange={(e, newValue) => setCurrentTab(newValue)}>
          <Tab label="All Events" />
          <Tab label="Upcoming" />
          <Tab label="Past" />
        </Tabs>
      </Paper>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load events. Please try again.
        </Alert>
      )}

      {!isLoading && !error && events.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            No events found. Create your first event to get started!
          </Typography>
        </Paper>
      )}

      {!isLoading && !error && events.length > 0 && (
        <Box>
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onRsvp={handleOpenRsvpDialog}
              canRsvp={true}
            />
          ))}
        </Box>
      )}

      <Fab
        color="primary"
        aria-label="create event"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        onClick={() => setCreateDialogOpen(true)}
      >
        <AddIcon />
      </Fab>

      <CreateEventDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
      />

      <Dialog open={rsvpDialogOpen} onClose={() => setRsvpDialogOpen(false)}>
        <DialogTitle>Update RSVP</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Response</InputLabel>
            <Select
              value={rsvpStatus}
              label="Response"
              onChange={(e) => setRsvpStatus(e.target.value)}
            >
              <MenuItem value="ATTENDING">Attending</MenuItem>
              <MenuItem value="MAYBE">Maybe</MenuItem>
              <MenuItem value="NOT_ATTENDING">Not Attending</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRsvpDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmitRsvp} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
