import React, { useState } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Paper,
  Fab
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useGetVisitsQuery, useVolunteerForVisitMutation } from '../visitsApi';
import VisitCard from '../components/VisitCard';
import CreateVisitDialog from '../components/CreateVisitDialog';

function TabPanel({ children, value, index }) {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function VisitsPage() {
  const [currentTab, setCurrentTab] = useState(0);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const statusFilters = ['', 'OPEN', 'ASSIGNED', 'COMPLETED'];
  const currentStatus = statusFilters[currentTab];

  const { data, isLoading, error } = useGetVisitsQuery({
    status: currentStatus || undefined
  });
  const [volunteerForVisit] = useVolunteerForVisitMutation();

  const handleVolunteer = async (visitId) => {
    try {
      await volunteerForVisit(visitId).unwrap();
    } catch (err) {
      console.error('Failed to volunteer:', err);
    }
  };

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
        {error.data?.error || 'Failed to load visits'}
      </Alert>
    );
  }

  const visits = data?.visits || [];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Visit Planning
      </Typography>

      <Alert severity="info" sx={{ mt: 2, mb: 2 }}>
        Coordinate visits to your elderly relatives. ADMIN can create slots, all members can volunteer.
      </Alert>

      <Paper>
        <Tabs value={currentTab} onChange={(e, newValue) => setCurrentTab(newValue)}>
          <Tab label="All Visits" />
          <Tab label="Open Slots" />
          <Tab label="Assigned" />
          <Tab label="Completed" />
        </Tabs>

        <TabPanel value={currentTab} index={0}>
          {visits.length === 0 ? (
            <Alert severity="info">
              No visits scheduled yet. Ask your family admin to create visit slots.
            </Alert>
          ) : (
            <Box>
              {visits.map((visit) => (
                <VisitCard
                  key={visit.id}
                  visit={visit}
                  onVolunteer={handleVolunteer}
                  canVolunteer={true}
                />
              ))}
            </Box>
          )}
        </TabPanel>

        <TabPanel value={currentTab} index={1}>
          {visits.length === 0 ? (
            <Alert severity="info">No open visit slots available.</Alert>
          ) : (
            <Box>
              {visits.map((visit) => (
                <VisitCard
                  key={visit.id}
                  visit={visit}
                  onVolunteer={handleVolunteer}
                  canVolunteer={true}
                />
              ))}
            </Box>
          )}
        </TabPanel>

        <TabPanel value={currentTab} index={2}>
          {visits.length === 0 ? (
            <Alert severity="info">No assigned visits.</Alert>
          ) : (
            <Box>
              {visits.map((visit) => (
                <VisitCard key={visit.id} visit={visit} canVolunteer={false} />
              ))}
            </Box>
          )}
        </TabPanel>

        <TabPanel value={currentTab} index={3}>
          {visits.length === 0 ? (
            <Alert severity="info">No completed visits yet.</Alert>
          ) : (
            <Box>
              {visits.map((visit) => (
                <VisitCard key={visit.id} visit={visit} canVolunteer={false} />
              ))}
            </Box>
          )}
        </TabPanel>
      </Paper>

      <Fab
        color="primary"
        aria-label="create visit"
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24
        }}
        onClick={() => setCreateDialogOpen(true)}
      >
        <AddIcon />
      </Fab>

      <CreateVisitDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
      />
    </Box>
  );
}
