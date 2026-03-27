import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  Button,
  CardActionArea
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  LocationOn as LocationIcon,
  People as PeopleIcon
} from '@mui/icons-material';

const statusColors = {
  PLANNING: 'info',
  ACTIVE: 'success',
  COMPLETED: 'default',
  CANCELLED: 'error'
};

export default function EventCard({ event, onRsvp, canRsvp }) {
  const navigate = useNavigate();
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getRsvpButtonText = (status) => {
    if (!status) return 'RSVP';
    switch (status) {
      case 'ATTENDING':
        return 'Attending';
      case 'NOT_ATTENDING':
        return 'Not Attending';
      case 'MAYBE':
        return 'Maybe';
      default:
        return 'RSVP';
    }
  };

  const getRsvpButtonColor = (status) => {
    switch (status) {
      case 'ATTENDING':
        return 'success';
      case 'NOT_ATTENDING':
        return 'error';
      case 'MAYBE':
        return 'warning';
      default:
        return 'primary';
    }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardActionArea onClick={() => navigate(`/events/${event.id}`)}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box>
              <Typography variant="h6">{event.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                For: {event.elderlyName}
              </Typography>
              <Chip
                label={event.status}
                color={statusColors[event.status]}
                size="small"
                sx={{ mt: 0.5 }}
              />
            </Box>
            {canRsvp && event.status !== 'CANCELLED' && event.status !== 'COMPLETED' && (
              <Button
                variant="contained"
                size="small"
                color={getRsvpButtonColor(event.userRsvpStatus)}
                onClick={(e) => {
                  e.stopPropagation();
                  onRsvp(event.id);
                }}
              >
                {getRsvpButtonText(event.userRsvpStatus)}
              </Button>
            )}
          </Box>

        {event.description && (
          <Typography variant="body2" sx={{ mb: 2 }}>
            {event.description}
          </Typography>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarIcon fontSize="small" color="action" />
            <Typography variant="body2">
              {formatDate(event.event_date)}
            </Typography>
          </Box>

          {event.event_time && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TimeIcon fontSize="small" color="action" />
              <Typography variant="body2">{event.event_time}</Typography>
            </Box>
          )}

          {event.location && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LocationIcon fontSize="small" color="action" />
              <Typography variant="body2">{event.location}</Typography>
            </Box>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PeopleIcon fontSize="small" color="action" />
            <Typography variant="body2">
              {event.attendingCount || 0} attending
            </Typography>
          </Box>
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
          Created by {event.createdByName}
        </Typography>
      </CardContent>
      </CardActionArea>
    </Card>
  );
}
