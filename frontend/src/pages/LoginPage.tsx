import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import LoginIcon from '@mui/icons-material/Login';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { ROLE_COLORS, ROLE_LABELS } from '../labels';
import type { Role } from '../types';

const DEMO_USERS: { role: Role; name: string; email: string; password: string }[] = [
  { role: 'ADMIN', name: 'Nadia El Fassi (Admin SI)', email: 'admin@helpdesk.local', password: 'Admin@2026' },
  { role: 'AGENT', name: 'Youssef Amrani (Support N2)', email: 'agent@helpdesk.local', password: 'Agent@2026' },
  { role: 'EMPLOYEE', name: 'Salma Benali (Finance)', email: 'employe@helpdesk.local', password: 'Employe@2026' },
];

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('admin@helpdesk.local');
  const [password, setPassword] = useState('Admin@2026');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const doLogin = async (targetEmail: string, targetPwd: string) => {
    setBusy(true);
    setError(null);
    try {
      await login(targetEmail.trim(), targetPwd);
      navigate(from.startsWith('/login') ? '/' : from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void doLogin(email, password);
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      <Box
        sx={{
          flex: 1,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 6,
          color: '#E2E8F0',
          background:
            'radial-gradient(circle at 20% 15%, rgba(2,132,199,0.35), transparent 45%), radial-gradient(circle at 80% 85%, rgba(15,76,129,0.45), transparent 50%), #0B1324',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #0F4C81 0%, #0284C7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}
          >
            <SupportAgentIcon />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 20, color: '#F8FAFC', lineHeight: 1.1 }}>
              Helpdesk Pro
            </Typography>
            <Typography sx={{ fontSize: 12, color: '#94A3B8' }}>Centre de services ITIL &amp; SLA</Typography>
          </Box>
        </Box>

        <Box sx={{ maxWidth: 470 }}>
          <Typography sx={{ fontSize: 38, fontWeight: 800, lineHeight: 1.15, color: '#F8FAFC' }}>
            Résolvez chaque incident avec maîtrise et traçabilité.
          </Typography>
          <Typography sx={{ mt: 2, color: '#94A3B8', fontSize: 15.5 }}>
            Centralisez les demandes collaborateurs, suivez vos engagements SLA en temps réel et collaborez entre agents via des notes internes sécurisées.
          </Typography>
          <Stack spacing={1.5} sx={{ mt: 4 }}>
            {[
              'Suivi SLA automatique par catégorie et priorité',
              'Notes internes réservées aux techniciens et admins',
              'Sécurité JWT & contrôle d’accès multi-rôles',
            ].map((item) => (
              <Box key={item} sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <CheckCircleOutlinedIcon sx={{ color: '#38BDF8', fontSize: 20 }} />
                <Typography sx={{ color: '#CBD5E1', fontSize: 14.5 }}>{item}</Typography>
              </Box>
            ))}
          </Stack>
        </Box>

        <Typography sx={{ fontSize: 12, color: '#64748B' }}>
          Spring Boot 4 · PostgreSQL · React TypeScript · JWT
        </Typography>
      </Box>

      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 2, md: 5 }, bgcolor: 'background.default' }}>
        <Paper sx={{ width: '100%', maxWidth: 440, p: { xs: 3, md: 4.5 }, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h2" sx={{ mb: 0.5 }}>
            Connexion
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Accédez au portail Helpdesk Pro.
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2}>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField
                label="Adresse e-mail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                fullWidth
              />
              <TextField
                label="Mot de passe"
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPwd((v) => !v)} edge="end">
                          {showPwd ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Button type="submit" variant="contained" size="large" disabled={busy} fullWidth>
                {busy ? 'Connexion…' : 'Se connecter'}
              </Button>
            </Stack>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
            Nouveau collaborateur ?{' '}
            <Link component={RouterLink} to="/register" sx={{ fontWeight: 600 }}>
              Créer un compte
            </Link>
          </Typography>

          <Divider sx={{ my: 2.5 }}>Connexion rapide (démo)</Divider>
          <Stack spacing={0.85}>
            {DEMO_USERS.map((u) => (
              <Box
                key={u.email}
                component="button"
                type="button"
                disabled={busy}
                onClick={() => {
                  setEmail(u.email);
                  setPassword(u.password);
                  void doLogin(u.email, u.password);
                }}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                  px: 1.5,
                  py: 1,
                  cursor: busy ? 'wait' : 'pointer',
                  textAlign: 'left',
                  fontFamily: 'inherit',
                  '&:hover': { borderColor: 'primary.main', bgcolor: '#F8FAFC' },
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Chip
                    size="small"
                    label={ROLE_LABELS[u.role]}
                    sx={{
                      height: 19,
                      fontSize: 10.5,
                      mb: 0.25,
                      bgcolor: `${ROLE_COLORS[u.role]}14`,
                      color: ROLE_COLORS[u.role],
                    }}
                  />
                  <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                    {u.name}
                  </Typography>
                </Box>
                <LoginIcon fontSize="small" color="action" />
              </Box>
            ))}
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}
