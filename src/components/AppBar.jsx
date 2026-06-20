import { useState } from 'react';
import {
  AppBar as MuiAppBar, Toolbar, Typography, IconButton, Button,
  Avatar, Menu, MenuItem, Box, Tooltip,
} from '@mui/material';
import {
  LightMode, DarkMode, AccountBalance, Logout, Person,
} from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import { logout } from '../api/auth';

const NAV_LINKS = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Accounts', path: '/accounts' },
];

export default function AppBar({ mode, onToggleTheme }) {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const email = localStorage.getItem('email') || '';
  const role = localStorage.getItem('role') || '';

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) await logout({ refreshToken });
    } finally {
      localStorage.clear();
      navigate('/login');
    }
  };

  return (
    <MuiAppBar position="fixed" elevation={1}>
      <Toolbar>
        <AccountBalance sx={{ mr: 1 }} />
        <Typography variant="h6" fontWeight={700} sx={{ mr: 4 }}>
          FinPay
        </Typography>

        <Box sx={{ flexGrow: 1, display: 'flex', gap: 1 }}>
          {NAV_LINKS.map((link) => (
            <Button key={link.path} color="inherit" component={Link} to={link.path}>
              {link.label}
            </Button>
          ))}
          {role === 'ADMIN' && (
            <Button color="inherit" component={Link} to="/admin">Admin</Button>
          )}
        </Box>

        <Tooltip title="Toggle dark mode">
          <IconButton color="inherit" onClick={onToggleTheme}>
            {mode === 'dark' ? <LightMode /> : <DarkMode />}
          </IconButton>
        </Tooltip>

        <Tooltip title="Account">
          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ ml: 1 }}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.dark' }}>
              {email.charAt(0).toUpperCase()}
            </Avatar>
          </IconButton>
        </Tooltip>

        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
          <MenuItem disabled>
            <Person sx={{ mr: 1 }} fontSize="small" /> {email}
          </MenuItem>
          <MenuItem onClick={handleLogout}>
            <Logout sx={{ mr: 1 }} fontSize="small" /> Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </MuiAppBar>
  );
}
