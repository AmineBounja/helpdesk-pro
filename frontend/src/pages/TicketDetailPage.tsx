import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import SendIcon from '@mui/icons-material/Send';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  MenuItem,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import {
  PRIORITY_LABELS,
  PRIORITY_ORDER,
  PRIORITY_STYLES,
  ROLE_LABELS,
  STATUS_LABELS,
  STATUS_ORDER,
  STATUS_STYLES,
  formatDateTime,
  formatRelative,
  formatSlaLabel,
} from '../labels';
import type { Ticket, TicketComment, TicketPriority, TicketStatus, UserSummary } from '../types';

export function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isStaff } = useAuth();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [agents, setAgents] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [content, setContent] = useState('');
  const [internalNote, setInternalNote] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ticketRes, commentsRes] = await Promise.all([
        api.get<Ticket>(`/api/tickets/${id}`),
        api.get<TicketComment[]>(`/api/tickets/${id}/comments`),
      ]);
      setTicket(ticketRes.data);
      setComments(commentsRes.data);
      if (isStaff) {
        const agentsRes = await api.get<UserSummary[]>('/api/users/agents');
        setAgents(agentsRes.data);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, isStaff]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleStatusChange = async (status: TicketStatus) => {
    if (!ticket) return;
    setActionError(null);
    try {
      const res = await api.patch<Ticket>(`/api/tickets/${ticket.id}/status`, { status });
      setTicket(res.data);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const handlePriorityChange = async (priority: TicketPriority) => {
    if (!ticket) return;
    setActionError(null);
    try {
      const res = await api.patch<Ticket>(`/api/tickets/${ticket.id}/priority`, { priority });
      setTicket(res.data);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const handleAssign = async (assigneeValue: string) => {
    if (!ticket) return;
    setActionError(null);
    try {
      const res = await api.patch<Ticket>(`/api/tickets/${ticket.id}/assign`, {
        assigneeId: assigneeValue ? Number(assigneeValue) : null,
      });
      setTicket(res.data);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const handleComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!ticket || !content.trim()) return;
    setSubmitting(true);
    setActionError(null);
    try {
      const res = await api.post<TicketComment>(`/api/tickets/${ticket.id}/comments`, {
        content: content.trim(),
        internalNote: isStaff ? internalNote : false,
      });
      setComments((prev) => [...prev, res.data]);
      setContent('');
      setInternalNote(false);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !ticket) {
    return (
      <Box sx={{ py: 8, display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !ticket) {
    return (
      <Stack spacing={2}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/tickets')} sx={{ alignSelf: 'flex-start' }}>
          Retour aux tickets
        </Button>
        <Alert severity="error">{error ?? 'Ticket introuvable'}</Alert>
      </Stack>
    );
  }

  return (
    <Stack spacing={2.5}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/tickets')} variant="outlined" size="small">
          File de tickets
        </Button>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Chip
            label={formatSlaLabel(ticket.slaDueAt, ticket.slaBreached, ticket.status)}
            color={ticket.slaBreached ? 'error' : 'default'}
            variant={ticket.slaBreached ? 'filled' : 'outlined'}
          />
          <Chip
            label={PRIORITY_LABELS[ticket.priority]}
            sx={{ bgcolor: PRIORITY_STYLES[ticket.priority].bg, color: PRIORITY_STYLES[ticket.priority].color }}
          />
          <Chip
            label={STATUS_LABELS[ticket.status]}
            sx={{ bgcolor: STATUS_STYLES[ticket.status].bg, color: STATUS_STYLES[ticket.status].color }}
          />
        </Stack>
      </Box>

      {actionError && <Alert severity="error">{actionError}</Alert>}

      <Box
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(300px, 1fr)' },
        }}
      >
        <Stack spacing={2.5}>
          <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700, color: 'primary.main' }}>
              {ticket.ticketKey} · {ticket.categoryName} [{ticket.categoryCode}]
            </Typography>
            <Typography variant="h2" sx={{ mt: 0.5, mb: 1.5 }}>
              {ticket.title}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
              {ticket.description}
            </Typography>
          </Paper>

          <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h3" sx={{ mb: 2 }}>
              Échanges &amp; Suivi ({comments.length})
            </Typography>

            {comments.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Aucun message pour le moment.
              </Typography>
            ) : (
              <Stack spacing={1.75} sx={{ mb: 3 }}>
                {comments.map((c) => (
                  <Box
                    key={c.id}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: c.internalNote ? '#FDE68A' : 'divider',
                      bgcolor: c.internalNote ? '#FFFBEB' : '#F8FAFC',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75, gap: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 26, height: 26, fontSize: 11, bgcolor: 'primary.main' }}>
                          {c.author.fullName.charAt(0).toUpperCase()}
                        </Avatar>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {c.author.fullName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {ROLE_LABELS[c.author.role]}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        {c.internalNote && (
                          <Chip
                            size="small"
                            icon={<LockOutlinedIcon sx={{ fontSize: 13 }} />}
                            label="Note interne"
                            color="warning"
                            variant="outlined"
                          />
                        )}
                        <Typography variant="caption" color="text.secondary">
                          {formatRelative(c.createdAt)}
                        </Typography>
                      </Stack>
                    </Box>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                      {c.content}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}

            <Divider sx={{ my: 2 }} />
            <Box component="form" onSubmit={handleComment}>
              <Stack spacing={1.5}>
                <TextField
                  placeholder={internalNote ? 'Rédiger une note interne (visible uniquement par le support)…' : 'Répondre au ticket…'}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  multiline
                  minRows={3}
                  fullWidth
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                  {isStaff ? (
                    <FormControlLabel
                      control={<Switch checked={internalNote} onChange={(e) => setInternalNote(e.target.checked)} color="warning" />}
                      label="Note interne support"
                    />
                  ) : (
                    <Box />
                  )}
                  <Button type="submit" variant="contained" endIcon={<SendIcon />} disabled={submitting || !content.trim()}>
                    {submitting ? 'Envoi…' : internalNote ? 'Enregistrer la note' : 'Envoyer la réponse'}
                  </Button>
                </Box>
              </Stack>
            </Box>
          </Paper>
        </Stack>

        <Stack spacing={2.5}>
          <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h3" sx={{ mb: 2 }}>
              Pilotage du ticket
            </Typography>
            <Stack spacing={2}>
              {isStaff ? (
                <>
                  <TextField
                    select
                    label="Statut"
                    value={ticket.status}
                    onChange={(e) => void handleStatusChange(e.target.value as TicketStatus)}
                    fullWidth
                  >
                    {STATUS_ORDER.map((s) => (
                      <MenuItem key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="Priorité"
                    value={ticket.priority}
                    onChange={(e) => void handlePriorityChange(e.target.value as TicketPriority)}
                    fullWidth
                  >
                    {PRIORITY_ORDER.map((p) => (
                      <MenuItem key={p} value={p}>
                        {PRIORITY_LABELS[p]}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="Technicien assigné"
                    value={ticket.assignee ? `${ticket.assignee.id}` : ''}
                    onChange={(e) => void handleAssign(e.target.value)}
                    fullWidth
                  >
                    <MenuItem value="">Non assigné</MenuItem>
                    {agents.map((a) => (
                      <MenuItem key={a.id} value={`${a.id}`}>
                        {a.fullName} ({a.department})
                      </MenuItem>
                    ))}
                  </TextField>
                </>
              ) : (
                <Stack direction="row" spacing={1}>
                  {ticket.status !== 'CLOSED' ? (
                    <Button fullWidth variant="outlined" onClick={() => void handleStatusChange('CLOSED')}>
                      Clôturer ma demande
                    </Button>
                  ) : (
                    <Button fullWidth variant="outlined" onClick={() => void handleStatusChange('OPEN')}>
                      Réouvrir ma demande
                    </Button>
                  )}
                </Stack>
              )}

              <Divider />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Demandeur
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {ticket.requester.fullName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {ticket.requester.department} · {ticket.requester.email}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Échéance SLA</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }} color={ticket.slaBreached ? 'error.main' : 'text.primary'}>
                  {formatDateTime(ticket.slaDueAt)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Créé le</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatDateTime(ticket.createdAt)}</Typography>
              </Box>
              {ticket.resolvedAt && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Résolu le</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatDateTime(ticket.resolvedAt)}</Typography>
                </Box>
              )}
            </Stack>
          </Paper>
        </Stack>
      </Box>
    </Stack>
  );
}
