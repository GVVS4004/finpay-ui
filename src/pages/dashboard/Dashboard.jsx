import { useMemo } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Skeleton,
  Table, TableBody, TableCell, TableHead, TableRow,
} from '@mui/material';
import { AccountBalance, CreditCard, TrendingUp } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { getAccounts } from '../../api/accounts';

function SummaryCard({ title, value, icon, color, loading }) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="body2" color="text.secondary">{title}</Typography>
            {loading
              ? <Skeleton width={120} height={40} />
              : <Typography variant="h5" fontWeight={700}>{value}</Typography>
            }
          </Box>
          <Box sx={{ bgcolor: `${color}.light`, p: 1.5, borderRadius: 2 }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const userId = localStorage.getItem('userId');

  const { data: accountsData, isLoading } = useQuery({
    queryKey: ['accounts', userId],
    queryFn: () => getAccounts(userId),
  });

  const accounts = accountsData?.data || [];

  const totalBalance = useMemo(
    () => accounts.reduce((sum, acc) => sum + parseFloat(acc.balance || 0), 0),
    [accounts]
  );

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>Dashboard</Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <SummaryCard
            title="Total Balance"
            value={`₹${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
            icon={<TrendingUp color="primary" />}
            color="primary"
            loading={isLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <SummaryCard
            title="Total Accounts"
            value={accounts.length}
            icon={<AccountBalance color="success" />}
            color="success"
            loading={isLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <SummaryCard
            title="Active Accounts"
            value={accounts.filter((a) => a.status === 'ACTIVE').length}
            icon={<CreditCard color="info" />}
            color="info"
            loading={isLoading}
          />
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Your Accounts</Typography>
          {isLoading ? (
            <Skeleton variant="rectangular" height={120} />
          ) : accounts.length === 0 ? (
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              No accounts yet. Go to Accounts to create one.
            </Typography>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Account Number</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Balance</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {accounts.map((acc) => (
                  <TableRow key={acc.accountNumber}>
                    <TableCell>{acc.accountNumber}</TableCell>
                    <TableCell>{acc.accountType}</TableCell>
                    <TableCell>
                      ₹{parseFloat(acc.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ color: acc.status === 'ACTIVE' ? 'success.main' : 'error.main', fontWeight: 600 }}
                      >
                        {acc.status}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
