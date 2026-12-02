import RefreshIcon from '@mui/icons-material/Refresh';
import { Alert, Button, Card, CardContent, CircularProgress, Stack, Typography } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';

type Health = { status: string; service: string };

export function StatusPage() {
  const [health, setHealth] = useState<Health | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<Health>('/api/health');
      setHealth(data);
    } catch {
      setHealth(null);
      setError("Impossible de joindre l'API Helpdesk sur le port 8083.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 680 }}>
      <Typography variant="h2">Diagnostic API &amp; Services</Typography>
      <Card>
        <CardContent>
          <Stack spacing={2}>
            {loading && (
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <CircularProgress size={22} />
                <Typography>Vérification de l'API…</Typography>
              </Stack>
            )}
            {!loading && health && (
              <Alert severity="success">
                Service {health.service} opérationnel ({health.status})
              </Alert>
            )}
            {!loading && error && <Alert severity="error">{error}</Alert>}
            <Button variant="contained" startIcon={<RefreshIcon />} onClick={() => void load()} disabled={loading}>
              Revérifier la connexion
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
