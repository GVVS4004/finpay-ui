import { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel,
  Skeleton, Snackbar, Alert, CircularProgress,
} from '@mui/material';
import { Add, AccountBalance } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAccounts, createAccount, deposit, withdraw } from '../../api/accounts';

const statusColor = { ACTIVE: 'success', FROZEN: 'error', INACTIVE: 'default' };

function AmountDialog({ open, onClose, title, onConfirm, loading }) {
  const [amount, setAmount] = useState('');

  const handleConfirm = () => {
    onConfirm(amount);
    setAmount('');
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <TextField
          label="Amount (₹)"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          fullWidth
          autoFocus
          sx={{ mt: 1 }}
          inputProps={{ min: 1 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleConfirm} disabled={!amount || loading}>
          {loading ? <CircularProgress size={20} /> : 'Confirm'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function Accounts() {
  const userId = localStorage.getItem('userId');
  const queryClient = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [accountType, setAccountType] = useState('SAVINGS');
  const [actionDialog, setActionDialog] = useState({ open: false, type: '', accountNumber: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const { data, isLoading } = useQuery({
    queryKey: ['accounts', userId],
    queryFn: () => getAccounts(userId),
  });

  const accounts = data?.data || [];

  const createMutation = useMutation({
    mutationFn: () => createAccount({ accountType }),
    onSuccess: () => {
      queryClient.invalidateQueries(['accounts', userId]);
      setCreateOpen(false);
      setSnackbar({ open: true, message: 'Account created successfully', severity: 'success' });
    },
    onError: (err) => {
      setSnackbar({ open: true, message: err.response?.data?.message || 'Failed to create account', severity: 'error' });
    },
  });

  const depositMutation = useMutation({
    mutationFn: ({ accountNumber, amount }) => deposit(accountNumber, { amount: parseFloat(amount) }),
    onSuccess: () => {
      queryClient.invalidateQueries(['accounts', userId]);
      setActionDialog({ open: false, type: '', accountNumber: '' });
      setSnackbar({ open: true, message: 'Deposit successful', severity: 'success' });
    },
    onError: (err) => {
      setSnackbar({ open: true, message: err.response?.data?.message || 'Deposit failed', severity: 'error' });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: ({ accountNumber, amount }) => withdraw(accountNumber, { amount: parseFloat(amount) }),
    onSuccess: () => {
      queryClient.invalidateQueries(['accounts', userId]);
      setActionDialog({ open: false, type: '', accountNumber: '' });
      setSnackbar({ open: true, message: 'Withdrawal successful', severity: 'success' });
    },
    onError: (err) => {
      setSnackbar({ open: true, message: err.response?.data?.message || 'Withdrawal failed', severity: 'error' });
    },
  });

  const handleAction = (amount) => {
    const { type, accountNumber } = actionDialog;
    if (type === 'deposit') depositMutation.mutate({ accountNumber, amount });
    else withdrawMutation.mutate({ accountNumber, amount });
  };

  const actionLoading = depositMutation.isPending || withdrawMutation.isPending;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Accounts</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setCreateOpen(true)}>
          New Account
        </Button>
      </Box>

      {isLoading ? (
        <Grid container spacing={3}>
          {[1, 2, 3].map((i) => <Grid item xs={12} sm={6} md={4} key={i}><Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} /></Grid>)}
        </Grid>
      ) : accounts.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <AccountBalance sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">No accounts yet</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Create your first account to get started
            </Typography>
            <Button variant="contained" startIcon={<Add />} onClick={() => setCreateOpen(true)}>
              Create Account
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {accounts.map((acc) => (
            <Grid item xs={12} sm={6} md={4} key={acc.accountNumber}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">{acc.accountType}</Typography>
                    <Chip label={acc.status} color={statusColor[acc.status]} size="small" />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                    {acc.accountNumber}
                  </Typography>
                  <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
                    ₹{parseFloat(acc.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="outlined"
                      color="success"
                      size="small"
                      fullWidth
                      disabled={acc.status !== 'ACTIVE'}
                      onClick={() => setActionDialog({ open: true, type: 'deposit', accountNumber: acc.accountNumber })}
                    >
                      Deposit
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      fullWidth
                      disabled={acc.status !== 'ACTIVE'}
                      onClick={() => setActionDialog({ open: true, type: 'withdraw', accountNumber: acc.accountNumber })}
                    >
                      Withdraw
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create Account Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Create New Account</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Account Type</InputLabel>
            <Select value={accountType} label="Account Type" onChange={(e) => setAccountType(e.target.value)}>
              <MenuItem value="SAVINGS">Savings</MenuItem>
              <MenuItem value="CURRENT">Current</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
            {createMutation.isPending ? <CircularProgress size={20} /> : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Deposit / Withdraw Dialog */}
      <AmountDialog
        open={actionDialog.open}
        onClose={() => setActionDialog({ open: false, type: '', accountNumber: '' })}
        title={actionDialog.type === 'deposit' ? 'Deposit Money' : 'Withdraw Money'}
        onConfirm={handleAction}
        loading={actionLoading}
      />

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
