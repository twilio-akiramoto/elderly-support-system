import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Box,
  Chip,
  Button,
  Avatar
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon
} from '@mui/icons-material';

const statusColors = {
  OPEN: 'default',
  ASSIGNED: 'primary',
  COMPLETED: 'success',
  CANCELLED: 'error'
};

export default function VisitCard({ visit, onVolunteer, canVolunteer }) {
  const navigate = useNavigate();
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardActionArea onClick={() => navigate(`/visits/${visit.id}`)}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box>
              <Typography variant="h6">
                {visit.elderlyName}
              </Typography>
              <Chip
                label={visit.status}
                color={statusColors[visit.status]}
                size="small"
                sx={{ mt: 0.5 }}
              />
            </Box>
            {visit.status === 'OPEN' && canVolunteer && (
              <Button
                variant="contained"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onVolunteer(visit.id);
                }}
              >
                Volunteer
              </Button>
            )}
          </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarIcon fontSize="small" color="action" />
            <Typography variant="body2">
              {formatDate(visit.scheduled_date)}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TimeIcon fontSize="small" color="action" />
            <Typography variant="body2">
              {formatTime(visit.scheduled_date)}
            </Typography>
          </Box>

          {visit.assignedToName && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PersonIcon fontSize="small" color="action" />
              <Typography variant="body2">
                Assigned to: {visit.assignedToName}
              </Typography>
            </Box>
          )}

          {visit.notes && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Notes: {visit.notes}
            </Typography>
          )}
        </Box>
      </CardContent>
      </CardActionArea>
    </Card>
  );
}
