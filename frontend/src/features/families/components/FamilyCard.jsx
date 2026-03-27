import React from 'react';
import {
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Chip,
  Box,
  Stack
} from '@mui/material';
import { Group as GroupIcon, Elderly as ElderlyIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const roleColors = {
  ADMIN: 'error',
  CAREGIVER: 'primary',
  SUPPORTER: 'success'
};

export default function FamilyCard({ family }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/families/${family.id}`);
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardActionArea onClick={handleClick} sx={{ height: '100%' }}>
        <CardContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="h6" component="div" gutterBottom>
              {family.name}
            </Typography>
            <Chip
              label={family.role}
              color={roleColors[family.role]}
              size="small"
            />
          </Box>

          <Stack spacing={1}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <GroupIcon fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                {family.memberCount} {family.memberCount === 1 ? 'member' : 'members'}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ElderlyIcon fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                {family.elderlyCount} elderly {family.elderlyCount === 1 ? 'profile' : 'profiles'}
              </Typography>
            </Box>

            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
              Created {new Date(family.createdAt).toLocaleDateString()}
            </Typography>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
