import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Fab,
  CircularProgress,
  Alert,
  Paper
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useGetFamiliesQuery } from '../familiesApi';
import FamilyCard from '../components/FamilyCard';
import CreateFamilyDialog from '../components/CreateFamilyDialog';

export default function FamiliesListPage() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { data, isLoading, error } = useGetFamiliesQuery();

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
        {error.data?.error || 'Failed to load families'}
      </Alert>
    );
  }

  const families = data?.families || [];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        My Families
      </Typography>

      {families.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', mt: 4 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No families yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Create a family to start coordinating care for your elderly relatives.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {families.map((family) => (
            <Grid item xs={12} sm={6} md={4} key={family.id}>
              <FamilyCard family={family} />
            </Grid>
          ))}
        </Grid>
      )}

      <Fab
        color="primary"
        aria-label="create family"
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24
        }}
        onClick={() => setCreateDialogOpen(true)}
      >
        <AddIcon />
      </Fab>

      <CreateFamilyDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
      />
    </Box>
  );
}
