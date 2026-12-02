import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import AddIcon from '@mui/icons-material/Add';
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
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Switch,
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
import { ROLE_COLORS, ROLE_LABELS } from '../labels';
import type { Role, UserSummary } from '../types';

const ROLES: Role[] = ['EMPLOYEE', 'AGENT', 'ADMIN'];

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<UserSummary | null>(null);
  const [busy, setBusy] = useState(false);

  const [createForm, setCreateForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'AGENT' as Role,
    department: 'Support IT',
  });

  const [editForm, setEditForm] = useState({
    fullName: '',
    role: 'AGENT' as Role,
    department: '',
    enabled: true,
  });

  const load = useCallback(async () => {
    try {
      const res = await api.get<UserSummary[]>('/api/admin/users');
      setUsers(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post('/api/admin/users', createForm);
      setCreateOpen(false);
      setCreateForm({ fullName: '', email: '', password: '', role: 'AGENT', department: 'Support IT' });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setBusy(true);
    setError(null);
    try {
      await api.patch(`/api/admin/users/${editTarget.id}`, editForm);
      setEditTarget(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack spacing={2.5}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h2">Utilisateurs &amp; Droits d'accès</Typography>
          <Typography variant="body2" color="text.secondary">
            Gérez les collaborateurs, techniciens support et administrateurs SI.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateOpen(true)}>
          Nouvel utilisateur
        </Button>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Paper sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nom</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Département</TableCell>
                <TableCell>Rôle</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{u.fullName}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{u.department}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={ROLE_LABELS[u.role]}
                      sx={{ bgcolor: `${ROLE_COLORS[u.role]}14`, color: ROLE_COLORS[u.role] }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={u.enabled ? 'Actif' : 'Désactivé'} color={u.enabled ? 'success' : 'default'} variant="outlined" />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setEditTarget(u);
                        setEditForm({ fullName: u.fullName, role: u.role, department: u.department, enabled: u.enabled });
                      }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Créer un utilisateur</DialogTitle>
        <DialogContent>
          <Stack component="form" id="create-user-form" spacing={2} onSubmit={handleCreate} sx={{ pt: 1 }}>
            <TextField label="Nom complet" value={createForm.fullName} onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })} required fullWidth />
            <TextField label="Email" type="email" value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} required fullWidth />
            <TextField label="Mot de passe" type="password" value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} required fullWidth />
            <TextField label="Département" value={createForm.department} onChange={(e) => setCreateForm({ ...createForm, department: e.target.value })} required fullWidth />
            <TextField select label="Rôle" value={createForm.role} onChange={(e) => setCreateForm({ ...createForm, role: e.target.value as Role })} fullWidth>
              {ROLES.map((r) => (
                <MenuItem key={r} value={r}>{ROLE_LABELS[r]}</MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setCreateOpen(false)} color="inherit">Annuler</Button>
          <Button type="submit" form="create-user-form" variant="contained" disabled={busy}>Créer</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(editTarget)} onClose={() => setEditTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Modifier l'utilisateur</DialogTitle>
        <DialogContent>
          <Stack component="form" id="edit-user-form" spacing={2} onSubmit={handleUpdate} sx={{ pt: 1 }}>
            <TextField label="Nom complet" value={editForm.fullName} onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })} required fullWidth />
            <TextField label="Département" value={editForm.department} onChange={(e) => setEditForm({ ...editForm, department: e.target.value })} required fullWidth />
            <TextField
              select
              label="Rôle"
              value={editForm.role}
              disabled={editTarget?.id === currentUser?.id}
              onChange={(e) => setEditForm({ ...editForm, role: e.target.value as Role })}
              fullWidth
            >
              {ROLES.map((r) => (
                <MenuItem key={r} value={r}>{ROLE_LABELS[r]}</MenuItem>
              ))}
            </TextField>
            <FormControlLabel
              control={
                <Switch
                  checked={editForm.enabled}
                  disabled={editTarget?.id === currentUser?.id}
                  onChange={(e) => setEditForm({ ...editForm, enabled: e.target.checked })}
                />
              }
              label={editForm.enabled ? 'Compte actif' : 'Compte désactivé'}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setEditTarget(null)} color="inherit">Annuler</Button>
          <Button type="submit" form="edit-user-form" variant="contained" disabled={busy}>Enregistrer</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
