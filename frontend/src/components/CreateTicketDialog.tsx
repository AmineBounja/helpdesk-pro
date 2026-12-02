import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { api, getErrorMessage } from '../api/client';
import { PRIORITY_LABELS, PRIORITY_ORDER } from '../labels';
import type { Category, Ticket, TicketPriority } from '../types';

interface CreateTicketDialogProps {
  open: boolean;
  categories: Category[];
  onClose: () => void;
  onCreated: (ticket: Ticket) => void;
}

export function CreateTicketDialog({ open, categories, onClose, onCreated }: CreateTicketDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('MEDIUM');
  const [categoryId, setCategoryId] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveCatId = categoryId || (categories[0] ? `${categories[0].id}` : '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!effectiveCatId) {
      setError('Veuillez sélectionner une catégorie.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { data } = await api.post<Ticket>('/api/tickets', {
        title: title.trim(),
        description: description.trim(),
        priority,
        categoryId: Number(effectiveCatId),
      });
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      onCreated(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Nouveau ticket d'incident</DialogTitle>
      <DialogContent>
        <Stack component="form" id="create-ticket-form" spacing={2} onSubmit={handleSubmit} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Objet de l'incident"
            placeholder="Ex: Impossibilité d'accéder au VPN Finance"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            fullWidth
            autoFocus
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              select
              label="Catégorie & SLA"
              value={effectiveCatId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              fullWidth
            >
              {categories.map((cat) => (
                <MenuItem key={cat.id} value={`${cat.id}`}>
                  [{cat.code}] {cat.name} (SLA {cat.slaHours}h)
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Priorité"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
              fullWidth
            >
              {PRIORITY_ORDER.slice()
                .reverse()
                .map((p) => (
                  <MenuItem key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </MenuItem>
                ))}
            </TextField>
          </Stack>
          <TextField
            label="Description détaillée"
            placeholder="Décrivez le contexte, le message d'erreur et l'impact utilisateur..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            multiline
            minRows={4}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={busy} color="inherit">
          Annuler
        </Button>
        <Button type="submit" form="create-ticket-form" variant="contained" disabled={busy}>
          {busy ? 'Création…' : 'Soumettre le ticket'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
