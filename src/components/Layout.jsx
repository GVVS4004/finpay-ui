import { Box, Toolbar } from '@mui/material';
import AppBar from './AppBar';

export default function Layout({ children, mode, onToggleTheme }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar mode={mode} onToggleTheme={onToggleTheme} />
      <Toolbar />
      <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: 'background.default' }}>
        {children}
      </Box>
    </Box>
  );
}
