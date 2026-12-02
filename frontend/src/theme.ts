import { createTheme } from '@mui/material/styles';

const HEADING_FONT = '"Plus Jakarta Sans", "Inter", system-ui, sans-serif';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0F4C81',
      dark: '#0A365C',
      light: '#0284C7',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#0284C7',
    },
    background: {
      default: '#F4F7FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#0F172A',
      secondary: '#64748B',
    },
    success: { main: '#16A34A' },
    warning: { main: '#D97706' },
    error: { main: '#DC2626' },
    divider: '#E2E8F0',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", system-ui, sans-serif',
    h1: { fontFamily: HEADING_FONT, fontWeight: 800, fontSize: '1.85rem', letterSpacing: '-0.025em' },
    h2: { fontFamily: HEADING_FONT, fontWeight: 700, fontSize: '1.45rem', letterSpacing: '-0.02em' },
    h3: { fontFamily: HEADING_FONT, fontWeight: 700, fontSize: '1.15rem', letterSpacing: '-0.015em' },
    h4: { fontFamily: HEADING_FONT, fontWeight: 700, fontSize: '1.05rem' },
    h5: { fontFamily: HEADING_FONT, fontWeight: 700, fontSize: '0.95rem' },
    h6: { fontFamily: HEADING_FONT, fontWeight: 700, fontSize: '0.9rem' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
        },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, textTransform: 'none', fontWeight: 600 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
          fontSize: '0.75rem',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          color: '#475569',
          backgroundColor: '#F8FAFC',
          whiteSpace: 'nowrap',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small' },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 16 },
      },
    },
  },
});

export const SIDEBAR_WIDTH = 260;
