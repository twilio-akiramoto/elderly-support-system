import React, { useState } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  Paper,
  Grid,
  Card,
  CardContent,
  Button
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import { useGetFamilyDetailsQuery } from '../familiesApi';
import MembersTable from '../components/MembersTable';
import AddMemberDialog from '../components/AddMemberDialog';
import EditMemberDialog from '../components/EditMemberDialog';
import RemoveMemberDialog from '../components/RemoveMemberDialog';
import ElderlyCard from '../components/ElderlyCard';
import AddElderlyDialog from '../components/AddElderlyDialog';
import FamilySettings from '../components/FamilySettings';

function TabPanel({ children, value, index }) {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function FamilyDetailsPage() {
  const { familyId } = useParams();
  const [currentTab, setCurrentTab] = useState(0);
  const [addMemberDialogOpen, setAddMemberDialogOpen] = useState(false);
  const [editMemberDialogOpen, setEditMemberDialogOpen] = useState(false);
  const [removeMemberDialogOpen, setRemoveMemberDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [addElderlyDialogOpen, setAddElderlyDialogOpen] = useState(false);

  const { data, isLoading, error } = useGetFamilyDetailsQuery(familyId);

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
        {error.data?.error || 'Failed to load family details'}
      </Alert>
    );
  }

  const family = data?.family;
  const userRole = family?.userRole;
  const members = family?.members || [];
  const elderly = family?.elderly || [];

  const handleAddMember = () => {
    setAddMemberDialogOpen(true);
  };

  const handleEditMember = (member) => {
    setSelectedMember(member);
    setEditMemberDialogOpen(true);
  };

  const handleRemoveMember = (member) => {
    setSelectedMember(member);
    setRemoveMemberDialogOpen(true);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {family?.name}
      </Typography>

      {/* Quick Stats */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h4">{members.length}</Typography>
              <Typography variant="body2" color="text.secondary">
                Members
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h4">{elderly.length}</Typography>
              <Typography variant="body2" color="text.secondary">
                Elderly Profiles
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">{userRole}</Typography>
              <Typography variant="body2" color="text.secondary">
                Your Role
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body1">
                {new Date(family?.createdAt).toLocaleDateString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Created
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper>
        <Tabs value={currentTab} onChange={(e, newValue) => setCurrentTab(newValue)}>
          <Tab label="Overview" />
          <Tab label="Elderly Profiles" />
          {userRole === 'ADMIN' && <Tab label="Settings" />}
        </Tabs>

        <TabPanel value={currentTab} index={0}>
          <MembersTable
            members={members}
            userRole={userRole}
            onAddMember={handleAddMember}
            onEditMember={handleEditMember}
            onRemoveMember={handleRemoveMember}
          />
        </TabPanel>

        <TabPanel value={currentTab} index={1}>
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Alert severity="info" sx={{ flexGrow: 1, mr: 2 }}>
              All family members can add elderly profiles
            </Alert>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setAddElderlyDialogOpen(true)}
            >
              Add Elderly Profile
            </Button>
          </Box>

          {elderly.length === 0 ? (
            <Alert severity="info">
              No elderly profiles yet. Add one to get started.
            </Alert>
          ) : (
            <Grid container spacing={3}>
              {elderly.map((elderlyProfile) => (
                <Grid item xs={12} sm={6} md={4} key={elderlyProfile.id}>
                  <ElderlyCard
                    elderly={elderlyProfile}
                    familyId={parseInt(familyId)}
                    userRole={userRole}
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>

        {userRole === 'ADMIN' && (
          <TabPanel value={currentTab} index={2}>
            <FamilySettings family={family} />
          </TabPanel>
        )}
      </Paper>

      {/* Dialogs */}
      <AddMemberDialog
        open={addMemberDialogOpen}
        onClose={() => setAddMemberDialogOpen(false)}
        familyId={familyId}
      />

      <EditMemberDialog
        open={editMemberDialogOpen}
        onClose={() => {
          setEditMemberDialogOpen(false);
          setSelectedMember(null);
        }}
        familyId={familyId}
        member={selectedMember}
      />

      <RemoveMemberDialog
        open={removeMemberDialogOpen}
        onClose={() => {
          setRemoveMemberDialogOpen(false);
          setSelectedMember(null);
        }}
        familyId={familyId}
        member={selectedMember}
      />

      <AddElderlyDialog
        open={addElderlyDialogOpen}
        onClose={() => setAddElderlyDialogOpen(false)}
        familyId={familyId}
      />
    </Box>
  );
}
