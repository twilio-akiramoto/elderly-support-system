import React from 'react';
import { Box, Container, Paper } from '@mui/material';
import PhoneVerificationForm from '../components/PhoneVerificationForm';

export default function PhoneVerificationPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default'
      }}
    >
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4 }}>
          <PhoneVerificationForm />
        </Paper>
      </Container>
    </Box>
  );
}
