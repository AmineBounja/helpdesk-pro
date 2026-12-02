import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { CreateTicketDialog } from '../components/CreateTicketDialog';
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
import type { Category, PageResponse, Ticket, TicketPriority, TicketStatus } from '../types';

export function TicketsPage() {
  const navigate = useNavigate();
  const { isStaff } = useAuth();

  const [data, setData] = useState<PageResponse<Ticket> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'ALL' | TicketStatus>('ALL');
  const [priority, setPriority] = useState<'ALL' | TicketPriority>('ALL');
  const [categoryId, setCategoryId] = useState('ALL');
  const [mineOnly, setMineOnly] = useState(false);
  const [unassignedOnly, setUnassignedOnly] = useState(false);
  const [slaBreachedOnly, setSlaBreachedOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    api.get<Category[]>('/api/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<PageResponse<Ticket>>('/api/tickets', {
        params: {
          status: status === 'ALL' ? undefined : status,
          priority: priority === 'ALL' ? undefined : priority,
          categoryId: categoryId === 'ALL' ? undefined : Number(categoryId),
          mineOnly,
          unassignedOnly,
          slaBreachedOnly,
          search: search.trim() || undefined,
          page,
          size: 12,
        },
      });
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status, priority, categoryId, mineOnly, unassignedOnly, slaBreachedOnly, search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 250);
    return () => clearTimeout(timer);
  }, [load]);

  return (
    <Stack spacing={2.5}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
        <Box>
          <Typography variant="h2">File de tickets</Typography>
          <Typography variant="body2" color="text.secondary">
            {data ? `${data.totalElements} ticket(s) trouvé(s)` : 'Chargement...'}
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
          Nouveau ticket
        </Button>
      </Box>

      <Paper sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
        <Box
          sx={{
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: '2fr 1fr 1fr 1fr' },
          }}
        >
          <TextField
            placeholder="Rechercher par clé (HD-...) ou objet…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <TextField
            select
            label="Statut"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as 'ALL' | TicketStatus);
              setPage(0);
            }}
          >
            <MenuItem value="ALL">Tous les statuts</MenuItem>
            {STATUS_ORDER.map((s) => (
              <MenuItem key={s} value={s}>
                {STATUS_LABELS[s]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Priorité"
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value as 'ALL' | TicketPriority);
              setPage(0);
            }}
          >
            <MenuItem value="ALL">Toutes priorités</MenuItem>
            {PRIORITY_ORDER.map((p) => (
              <MenuItem key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Catégorie"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(0);
            }}
          >
            <MenuItem value="ALL">Toutes catégories</MenuItem>
            {categories.map((c) => (
              <MenuItem key={c.id} value={`${c.id}`}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: 'wrap', gap: 1 }}>
          {isStaff && (
            <>
              <Chip
                size="small"
                label="Mes tickets assignés"
                color={mineOnly ? 'primary' : 'default'}
                variant={mineOnly ? 'filled' : 'outlined'}
                onClick={() => {
                  setMineOnly((v) => !v);
                  setUnassignedOnly(false);
                  setPage(0);
                }}
              />
              <Chip
                size="small"
                label="Non assignés"
                color={unassignedOnly ? 'primary' : 'default'}
                variant={unassignedOnly ? 'filled' : 'outlined'}
                onClick={() => {
                  setUnassignedOnly((v) => !v);
                  setMineOnly(false);
                  setPage(0);
                }}
              />
            </>
          )}
          <Chip
            size="small"
            label="Hors SLA"
            color={slaBreachedOnly ? 'error' : 'default'}
            variant={slaBreachedOnly ? 'filled' : 'outlined'}
            onClick={() => {
              setSlaBreachedOnly((v) => !v);
              setPage(0);
            }}
          />
        </Stack>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}

      {loading && !data ? (
        <Box sx={{ py: 6, display: 'grid', placeItems: 'center' }}>
          <CircularProgress />
        </Box>
      ) : (
        data && (
          <Paper sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Clé</TableCell>
                    <TableCell>Objet</TableCell>
                    <TableCell>Catégorie</TableCell>
                    <TableCell>Priorité</TableCell>
                    <TableCell>Statut</TableCell>
                    <TableCell>SLA</TableCell>
                    <TableCell>Assigné à</TableCell>
                    <TableCell>Créé</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.content.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                        Aucun ticket ne correspond à ces critères.
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.content.map((t) => (
                      <TableRow
                        key={t.id}
                        hover
                        onClick={() => navigate(`/tickets/${t.id}`)}
                        sx={{ cursor: 'pointer' }}
                      >
                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, color: 'primary.main' }}>
                          {t.ticketKey}
                        </TableCell>
                        <TableCell sx={{ maxWidth: 320 }}>
                          <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                            {t.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Demandeur : {t.requester.fullName}
                          </Typography>
                        </TableCell>
                        <TableCell>{t.categoryName}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={PRIORITY_LABELS[t.priority]}
                            sx={{ bgcolor: PRIORITY_STYLES[t.priority].bg, color: PRIORITY_STYLES[t.priority].color }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={STATUS_LABELS[t.status]}
                            sx={{ bgcolor: STATUS_STYLES[t.status].bg, color: STATUS_STYLES[t.status].color }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={formatSlaLabel(t.slaDueAt, t.slaBreached, t.status)}
                            color={t.slaBreached ? 'error' : 'default'}
                            variant={t.slaBreached ? 'filled' : 'outlined'}
                          />
                        </TableCell>
                        <TableCell>
                          {t.assignee ? t.assignee.fullName : <Typography variant="caption" color="text.secondary">Non assigné</Typography>}
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatRelative(t.createdAt)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            {data.totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <Pagination count={data.totalPages} page={page + 1} onChange={(_, v) => setPage(v - 1)} color="primary" />
              </Box>
            )}
          </Paper>
        )
      )}

      <CreateTicketDialog
        open={dialogOpen}
        categories={categories}
        onClose={() => setDialogOpen(false)}
        onCreated={(created) => {
          setDialogOpen(false);
          navigate(`/tickets/${created.id}`);
        }}
      />
    </Stack>
  );
}
