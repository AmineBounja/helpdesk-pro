import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AssignmentLateOutlinedIcon from '@mui/icons-material/AssignmentLateOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import {
  PRIORITY_LABELS,
  PRIORITY_ORDER,
  PRIORITY_STYLES,
  STATUS_LABELS,
  STATUS_ORDER,
  STATUS_STYLES,
  formatRelative,
  formatSlaLabel,
} from '../labels';
import type { DashboardSummary } from '../types';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, isStaff } = useAuth();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<DashboardSummary>('/api/dashboard');
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !data) {
    return (
      <Box sx={{ py: 8, display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Stack spacing={3}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h2">Bonjour, {user?.fullName}</Typography>
          <Typography variant="body2" color="text.secondary">
            {isStaff
              ? 'Supervision globale des incidents, engagements SLA et charge support.'
              : 'Suivez vos demandes d’assistance et leurs délais de résolution.'}
          </Typography>
        </Box>
        <Button variant="outlined" onClick={() => navigate('/tickets')}>
          Voir la file de tickets
        </Button>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      {data && (
        <>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(5, 1fr)' },
            }}
          >
            {[
              { label: 'Total tickets', value: data.totalTickets, color: '#0F4C81', icon: <ConfirmationNumberOutlinedIcon /> },
              { label: 'Ouverts', value: data.openTickets, color: '#2563EB', icon: <HourglassTopIcon /> },
              { label: 'En cours', value: data.inProgressTickets, color: '#7C3AED', icon: <HourglassTopIcon /> },
              { label: 'Résolus / Fermés', value: data.resolvedTickets + data.closedTickets, color: '#16A34A', icon: <CheckCircleOutlinedIcon /> },
              { label: 'Respect SLA', value: `${data.slaCompliancePercent}%`, color: data.slaBreachedCount > 0 ? '#DC2626' : '#0F766E', icon: data.slaBreachedCount > 0 ? <AssignmentLateOutlinedIcon /> : <VerifiedOutlinedIcon /> },
            ].map((kpi) => (
              <Paper key={kpi.label} sx={{ p: 2.25, border: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: kpi.color }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {kpi.label}
                  </Typography>
                  {kpi.icon}
                </Box>
                <Typography variant="h1" sx={{ mt: 0.75, color: kpi.color }}>
                  {kpi.value}
                </Typography>
              </Paper>
            ))}
          </Box>

          <Box
            sx={{
              display: 'grid',
              gap: 3,
              gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
            }}
          >
            <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h3" sx={{ mb: 2 }}>
                Répartition par statut
              </Typography>
              <Stack spacing={1.5}>
                {STATUS_ORDER.map((status) => {
                  const count = data.byStatus?.[status] ?? 0;
                  const pct = data.totalTickets > 0 ? Math.round((count / data.totalTickets) * 100) : 0;
                  const style = STATUS_STYLES[status];
                  return (
                    <Box key={status}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {STATUS_LABELS[status]}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                          {count} ({pct}%)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={pct}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          bgcolor: '#EEF2F7',
                          '& .MuiLinearProgress-bar': { bgcolor: style.accent, borderRadius: 4 },
                        }}
                      />
                    </Box>
                  );
                })}
              </Stack>
            </Paper>

            <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h3" sx={{ mb: 2 }}>
                Répartition par priorité &amp; SLA
              </Typography>
              <Stack spacing={1.5}>
                {PRIORITY_ORDER.slice()
                  .reverse()
                  .map((priority) => {
                    const count = data.byPriority?.[priority] ?? 0;
                    const pct = data.totalTickets > 0 ? Math.round((count / data.totalTickets) * 100) : 0;
                    const style = PRIORITY_STYLES[priority];
                    return (
                      <Box key={priority}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {PRIORITY_LABELS[priority]}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                            {count} ({pct}%)
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={pct}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            bgcolor: '#EEF2F7',
                            '& .MuiLinearProgress-bar': { bgcolor: style.color, borderRadius: 4 },
                          }}
                        />
                      </Box>
                    );
                  })}
              </Stack>
              {data.slaBreachedCount > 0 && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  {data.slaBreachedCount} ticket(s) actuellement en dépassement SLA.
                </Alert>
              )}
            </Paper>
          </Box>

          <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="h3">Tickets récents</Typography>
              <Button size="small" onClick={() => navigate('/tickets')}>
                Tous les tickets
              </Button>
            </Box>
            {data.recentTickets.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Aucun ticket enregistré pour le moment.
              </Typography>
            ) : (
              <Stack divider={<Divider flexItem />}>
                {data.recentTickets.map((t) => (
                  <Box
                    key={t.id}
                    onClick={() => navigate(`/tickets/${t.id}`)}
                    sx={{
                      py: 1.35,
                      px: 1,
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1.5,
                      cursor: 'pointer',
                      borderRadius: 1,
                      '&:hover': { bgcolor: '#F8FAFC' },
                    }}
                  >
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
                        <Box component="span" sx={{ fontFamily: 'monospace', color: 'primary.main', mr: 1 }}>
                          {t.ticketKey}
                        </Box>
                        {t.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {t.categoryName} · {t.requester.fullName} · {formatRelative(t.createdAt)}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                      <Chip
                        size="small"
                        label={formatSlaLabel(t.slaDueAt, t.slaBreached, t.status)}
                        color={t.slaBreached ? 'error' : 'default'}
                        variant={t.slaBreached ? 'filled' : 'outlined'}
                      />
                      <Chip
                        size="small"
                        label={PRIORITY_LABELS[t.priority]}
                        sx={{ bgcolor: PRIORITY_STYLES[t.priority].bg, color: PRIORITY_STYLES[t.priority].color }}
                      />
                      <Chip
                        size="small"
                        label={STATUS_LABELS[t.status]}
                        sx={{ bgcolor: STATUS_STYLES[t.status].bg, color: STATUS_STYLES[t.status].color }}
                      />
                    </Stack>
                  </Box>
                ))}
              </Stack>
            )}
          </Paper>
        </>
      )}
    </Stack>
  );
}
