import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  Chip,
  Grid,
  Card,
  CardContent
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import {
  useGetExpensesQuery,
  useAddExpenseMutation,
  useDeleteExpenseMutation
} from '../eventExpensesApi';
import { useAuth } from '../../../shared/hooks/useAuth';

export default function ExpensesTab({ eventId, isCreatorOrAdmin }) {
  const { user } = useAuth();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: '',
    category: '',
    receiptUrl: ''
  });

  const { data, isLoading, error } = useGetExpensesQuery(eventId);
  const [addExpense, { isLoading: isAdding }] = useAddExpenseMutation();
  const [deleteExpense] = useDeleteExpenseMutation();

  const expenses = data?.expenses || [];
  const summary = data?.summary || { totalExpenses: 0, attendingCount: 0, perPersonShare: 0 };
  const balances = data?.balances || [];

  const handleAddExpense = async () => {
    if (!newExpense.description.trim() || !newExpense.amount) return;

    try {
      await addExpense({
        eventId,
        ...newExpense,
        amount: parseFloat(newExpense.amount)
      }).unwrap();
      setAddDialogOpen(false);
      setNewExpense({ description: '', amount: '', category: '', receiptUrl: '' });
    } catch (err) {
      console.error('Failed to add expense:', err);
    }
  };

  const handleDelete = async (expenseId) => {
    if (window.confirm('Delete this expense?')) {
      try {
        await deleteExpense({ eventId, expenseId }).unwrap();
      } catch (err) {
        console.error('Failed to delete expense:', err);
      }
    }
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
        Failed to load expenses. Please try again.
      </Alert>
    );
  }

  return (
    <Box>
      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h4" color="primary">
                ${summary.totalExpenses.toFixed(2)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Expenses
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h4" color="primary">
                {summary.attendingCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Attendees
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h4" color="primary">
                ${summary.perPersonShare.toFixed(2)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Per Person Share
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Member Balances */}
      {balances.length > 0 && (
        <Paper sx={{ p: 2, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Member Balances
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Member</TableCell>
                  <TableCell align="right">Paid</TableCell>
                  <TableCell align="right">Share</TableCell>
                  <TableCell align="right">Balance</TableCell>
                  <TableCell align="center">Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {balances.map((balance) => (
                  <TableRow key={balance.userId}>
                    <TableCell>{balance.userName}</TableCell>
                    <TableCell align="right">${balance.paid.toFixed(2)}</TableCell>
                    <TableCell align="right">${balance.share.toFixed(2)}</TableCell>
                    <TableCell align="right">
                      {balance.balance >= 0 ? '+' : ''}${balance.balance.toFixed(2)}
                    </TableCell>
                    <TableCell align="center">
                      {balance.balance > 0.01 ? (
                        <Chip icon={<CheckIcon />} label="Owed" color="success" size="small" />
                      ) : balance.balance < -0.01 ? (
                        <Chip icon={<CancelIcon />} label="Owes" color="error" size="small" />
                      ) : (
                        <Chip label="Even" color="default" size="small" />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Expense List */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Expenses</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setAddDialogOpen(true)}
        >
          Add Expense
        </Button>
      </Box>

      {expenses.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No expenses yet. Add one to start tracking costs.
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Description</TableCell>
                <TableCell>Category</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Paid By</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {expenses.map((expense) => {
                const canDelete = expense.paid_by === user?.userId || isCreatorOrAdmin;

                return (
                  <TableRow key={expense.id}>
                    <TableCell>{expense.description}</TableCell>
                    <TableCell>
                      {expense.category && (
                        <Chip label={expense.category} size="small" />
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <strong>${expense.amount.toFixed(2)}</strong>
                    </TableCell>
                    <TableCell>
                      {expense.paidByName}
                      {expense.paid_by === user?.userId && ' (You)'}
                    </TableCell>
                    <TableCell>
                      {new Date(expense.paid_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell align="center">
                      {canDelete && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(expense.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Add Expense Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Expense</DialogTitle>
        <DialogContent>
          <TextField
            label="Description"
            fullWidth
            required
            margin="normal"
            value={newExpense.description}
            onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
            placeholder="e.g., Food, Decorations, Venue..."
          />

          <TextField
            label="Amount"
            fullWidth
            required
            type="number"
            margin="normal"
            value={newExpense.amount}
            onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
            InputProps={{ startAdornment: '$' }}
            inputProps={{ min: 0, step: 0.01 }}
          />

          <TextField
            label="Category (optional)"
            fullWidth
            margin="normal"
            value={newExpense.category}
            onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
            placeholder="e.g., Food, Drinks, Decorations..."
          />

          <TextField
            label="Receipt URL (optional)"
            fullWidth
            margin="normal"
            value={newExpense.receiptUrl}
            onChange={(e) => setNewExpense({ ...newExpense, receiptUrl: e.target.value })}
            placeholder="https://..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)} disabled={isAdding}>
            Cancel
          </Button>
          <Button
            onClick={handleAddExpense}
            variant="contained"
            disabled={isAdding || !newExpense.description.trim() || !newExpense.amount}
          >
            {isAdding ? <CircularProgress size={24} /> : 'Add Expense'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
