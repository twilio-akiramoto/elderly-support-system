import React, { useState } from 'react';
import {
  Box,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
  LinearProgress
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import {
  useGetFoodItemsQuery,
  useAddFoodItemMutation,
  useAssignFoodItemMutation,
  useConfirmFoodItemMutation,
  useUnassignFoodItemMutation,
  useDeleteFoodItemMutation
} from '../eventFoodApi';
import { useAuth } from '../../../shared/hooks/useAuth';

const CATEGORIES = [
  { id: 'drinks', label: '🥤 Drinks', icon: '🥤' },
  { id: 'sides', label: '🥗 Sides', icon: '🥗' },
  { id: 'mains', label: '🍗 Mains', icon: '🍗' },
  { id: 'decorations', label: '🎀 Decorations', icon: '🎀' },
  { id: 'dessert', label: '🍰 Dessert', icon: '🍰' },
  { id: 'plasticware', label: '🍽️ Plasticware', icon: '🍽️' }
];

const STATUS_COLORS = {
  NEEDED: 'error',
  ASSIGNED: 'warning',
  CONFIRMED: 'success',
  DELIVERED: 'info'
};

const STATUS_ICONS = {
  NEEDED: <WarningIcon fontSize="small" />,
  ASSIGNED: <ScheduleIcon fontSize="small" />,
  CONFIRMED: <CheckIcon fontSize="small" />,
  DELIVERED: <CheckIcon fontSize="small" />
};

export default function FoodCoordinationTab({ eventId, isCreatorOrAdmin }) {
  const { user } = useAuth();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [newItem, setNewItem] = useState({
    category: 'drinks',
    itemName: '',
    quantity: '',
    notes: ''
  });

  const { data, isLoading, error } = useGetFoodItemsQuery(eventId);
  const [addFoodItem, { isLoading: isAdding }] = useAddFoodItemMutation();
  const [assignFoodItem] = useAssignFoodItemMutation();
  const [confirmFoodItem] = useConfirmFoodItemMutation();
  const [unassignFoodItem] = useUnassignFoodItemMutation();
  const [deleteFoodItem] = useDeleteFoodItemMutation();

  const foodItems = data?.foodItems || [];

  const handleAddItem = async () => {
    if (!newItem.itemName.trim()) return;

    try {
      await addFoodItem({
        eventId,
        ...newItem
      }).unwrap();
      setAddDialogOpen(false);
      setNewItem({ category: 'drinks', itemName: '', quantity: '', notes: '' });
    } catch (err) {
      console.error('Failed to add food item:', err);
    }
  };

  const handleAssign = async (foodItemId) => {
    try {
      await assignFoodItem({ eventId, foodItemId }).unwrap();
    } catch (err) {
      console.error('Failed to assign food item:', err);
    }
  };

  const handleConfirm = async (foodItemId) => {
    try {
      await confirmFoodItem({ eventId, foodItemId }).unwrap();
    } catch (err) {
      console.error('Failed to confirm food item:', err);
    }
  };

  const handleUnassign = async (foodItemId) => {
    try {
      await unassignFoodItem({ eventId, foodItemId }).unwrap();
    } catch (err) {
      console.error('Failed to unassign food item:', err);
    }
  };

  const handleDelete = async (foodItemId) => {
    if (window.confirm('Delete this food item?')) {
      try {
        await deleteFoodItem({ eventId, foodItemId }).unwrap();
      } catch (err) {
        console.error('Failed to delete food item:', err);
      }
    }
  };

  const getItemsByCategory = (categoryId) => {
    return foodItems.filter(item => item.category === categoryId);
  };

  const getCategoryProgress = (categoryId) => {
    const items = getItemsByCategory(categoryId);
    if (items.length === 0) return 0;
    const assigned = items.filter(item => item.status !== 'NEEDED').length;
    return (assigned / items.length) * 100;
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        Failed to load food items. Please try again.
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="body1" color="text.secondary">
          Coordinate what everyone brings to the event
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setAddDialogOpen(true)}
        >
          Add Item
        </Button>
      </Box>

      {CATEGORIES.map((category) => {
        const items = getItemsByCategory(category.id);
        const progress = getCategoryProgress(category.id);

        return (
          <Accordion key={category.id} defaultExpanded={items.length > 0}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2 }}>
                <Typography variant="h6" sx={{ flexGrow: 1 }}>
                  {category.label} ({items.length})
                </Typography>
                {items.length > 0 && (
                  <Box sx={{ width: 120 }}>
                    <LinearProgress variant="determinate" value={progress} />
                  </Box>
                )}
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              {items.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No items in this category yet
                </Typography>
              ) : (
                <List>
                  {items.map((item) => {
                    const isAssignedToUser = item.assigned_to === user?.userId;

                    return (
                      <ListItem
                        key={item.id}
                        secondaryAction={
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            {isCreatorOrAdmin && (
                              <IconButton
                                edge="end"
                                size="small"
                                color="error"
                                onClick={() => handleDelete(item.id)}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            )}
                            <Chip
                              icon={STATUS_ICONS[item.status]}
                              label={item.status}
                              color={STATUS_COLORS[item.status]}
                              size="small"
                            />
                          </Box>
                        }
                        sx={{
                          border: 1,
                          borderColor: 'divider',
                          borderRadius: 1,
                          mb: 1
                        }}
                      >
                        <ListItemText
                          primary={
                            <Box>
                              <Typography variant="body1" fontWeight="medium">
                                {item.item_name}
                                {item.quantity && (
                                  <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                                    ({item.quantity})
                                  </Typography>
                                )}
                              </Typography>
                            </Box>
                          }
                          secondary={
                            <Box sx={{ mt: 0.5 }}>
                              {item.assignedToName && (
                                <Typography variant="body2" color="text.secondary">
                                  {item.assignedToName}
                                  {isAssignedToUser && ' (You)'}
                                </Typography>
                              )}
                              {item.notes && (
                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                  {item.notes}
                                </Typography>
                              )}
                              <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                                {item.status === 'NEEDED' && (
                                  <Button
                                    size="small"
                                    variant="contained"
                                    onClick={() => handleAssign(item.id)}
                                  >
                                    I'll bring this
                                  </Button>
                                )}
                                {isAssignedToUser && item.status === 'ASSIGNED' && (
                                  <>
                                    <Button
                                      size="small"
                                      variant="contained"
                                      color="success"
                                      onClick={() => handleConfirm(item.id)}
                                    >
                                      Confirm
                                    </Button>
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      onClick={() => handleUnassign(item.id)}
                                    >
                                      Can't bring
                                    </Button>
                                  </>
                                )}
                              </Box>
                            </Box>
                          }
                        />
                      </ListItem>
                    );
                  })}
                </List>
              )}
            </AccordionDetails>
          </Accordion>
        );
      })}

      {/* Add Item Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Food Item</DialogTitle>
        <DialogContent>
          <TextField
            label="Category"
            select
            fullWidth
            margin="normal"
            value={newItem.category}
            onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
          >
            {CATEGORIES.map((cat) => (
              <MenuItem key={cat.id} value={cat.id}>
                {cat.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Item Name"
            fullWidth
            required
            margin="normal"
            value={newItem.itemName}
            onChange={(e) => setNewItem({ ...newItem, itemName: e.target.value })}
            placeholder="e.g., Caesar Salad, Soda, Plates..."
          />

          <TextField
            label="Quantity (optional)"
            fullWidth
            margin="normal"
            value={newItem.quantity}
            onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
            placeholder="e.g., Serves 8, 2 liters, Large bowl..."
          />

          <TextField
            label="Notes (optional)"
            fullWidth
            multiline
            rows={2}
            margin="normal"
            value={newItem.notes}
            onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
            placeholder="Any special instructions..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)} disabled={isAdding}>
            Cancel
          </Button>
          <Button
            onClick={handleAddItem}
            variant="contained"
            disabled={isAdding || !newItem.itemName.trim()}
          >
            {isAdding ? <CircularProgress size={24} /> : 'Add Item'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
