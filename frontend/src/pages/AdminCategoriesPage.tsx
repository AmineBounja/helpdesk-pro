import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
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
import type { Category } from '../types';

const EMPTY_FORM = { name: '', code: '', description: '', slaHours: '8' };

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<{ open: boolean; editingId: number | null }>({ open: false, editingId: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get<Category[]>('/api/categories');
      setCategories(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const payload = {
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
      slaHours: Number(form.slaHours),
    };
    try {
      if (modal.editingId) {
        await api.put(`/api/categories/${modal.editingId}`, payload);
      } else {
        await api.post('/api/categories', payload);
      }
      setModal({ open: false, editingId: null });
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await api.delete(`/api/categories/${id}`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <Stack spacing={2.5}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h2">Catégories &amp; Engagements SLA</Typography>
          <Typography variant="body2" color="text.secondary">
            Définissez les domaines d'incidents et les délais cibles de résolution.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setForm(EMPTY_FORM);
            setModal({ open: true, editingId: null });
          }}
        >
          Nouvelle catégorie
        </Button>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Paper sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Code</TableCell>
                <TableCell>Nom</TableCell>
                <TableCell>SLA cible</TableCell>
                <TableCell>Description</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {categories.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>{c.code}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{c.name}</TableCell>
                  <TableCell>
                    <Chip size="small" label={`${c.slaHours} heures`} color="primary" variant="outlined" />
                  </TableCell>
                  <TableCell>{c.description || '—'}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setForm({
                          name: c.name,
                          code: c.code,
                          description: c.description ?? '',
                          slaHours: `${c.slaHours}`,
                        });
                        setModal({ open: true, editingId: c.id });
                      }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => void handleDelete(c.id)}>
                      <DeleteOutlinedIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={modal.open} onClose={() => setModal({ open: false, editingId: null })} maxWidth="xs" fullWidth>
        <DialogTitle>{modal.editingId ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</DialogTitle>
        <DialogContent>
          <Stack component="form" id="cat-form" spacing={2} onSubmit={handleSubmit} sx={{ pt: 1 }}>
            <TextField label="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required fullWidth />
            <Stack direction="row" spacing={1.5}>
              <TextField label="Code (ex: NET)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required fullWidth />
              <TextField label="SLA (heures)" type="number" value={form.slaHours} onChange={(e) => setForm({ ...form, slaHours: e.target.value })} required fullWidth />
            </Stack>
            <TextField label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} multiline minRows={2} fullWidth />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setModal({ open: false, editingId: null })} color="inherit">Annuler</Button>
          <Button type="submit" form="cat-form" variant="contained" disabled={busy}>
            Enregistrer
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
