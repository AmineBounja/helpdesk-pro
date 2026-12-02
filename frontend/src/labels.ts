import type { Role, TicketPriority, TicketStatus } from './types';

export const ROLE_LABELS: Record<Role, string> = {
  EMPLOYEE: 'Collaborateur',
  AGENT: 'Technicien Support',
  ADMIN: 'Administrateur SI',
};

export const ROLE_COLORS: Record<Role, string> = {
  EMPLOYEE: '#0F766E',
  AGENT: '#0284C7',
  ADMIN: '#7C3AED',
};

export const STATUS_ORDER: TicketStatus[] = ['OPEN', 'IN_PROGRESS', 'WAITING_USER', 'RESOLVED', 'CLOSED'];

export const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: 'Ouvert',
  IN_PROGRESS: 'En cours',
  WAITING_USER: 'Attente client',
  RESOLVED: 'Résolu',
  CLOSED: 'Fermé',
};

export const STATUS_STYLES: Record<TicketStatus, { bg: string; color: string; accent: string }> = {
  OPEN: { bg: '#DBEAFE', color: '#1D4ED8', accent: '#2563EB' },
  IN_PROGRESS: { bg: '#EDE9FE', color: '#6D28D9', accent: '#7C3AED' },
  WAITING_USER: { bg: '#FEF3C7', color: '#B45309', accent: '#D97706' },
  RESOLVED: { bg: '#DCFCE7', color: '#15803D', accent: '#16A34A' },
  CLOSED: { bg: '#F1F5F9', color: '#475569', accent: '#64748B' },
};

export const PRIORITY_ORDER: TicketPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  LOW: 'Basse',
  MEDIUM: 'Moyenne',
  HIGH: 'Haute',
  CRITICAL: 'Critique',
};

export const PRIORITY_STYLES: Record<TicketPriority, { bg: string; color: string }> = {
  LOW: { bg: '#F1F5F9', color: '#475569' },
  MEDIUM: { bg: '#E0F2FE', color: '#0369A1' },
  HIGH: { bg: '#FEF3C7', color: '#B45309' },
  CRITICAL: { bg: '#FEE2E2', color: '#B91C1C' },
};

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export function formatRelative(iso?: string | null): string {
  if (!iso) return '—';
  const diffMin = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return "à l'instant";
  if (diffMin < 60) return `il y a ${diffMin} min`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `il y a ${diffH} h`;
  const diffD = Math.round(diffH / 24);
  if (diffD < 7) return `il y a ${diffD} j`;
  return formatDateTime(iso);
}

export function formatSlaLabel(slaDueAt: string, breached: boolean, status: TicketStatus): string {
  if (status === 'RESOLVED' || status === 'CLOSED') {
    return 'Clôturé';
  }
  const diffMs = new Date(slaDueAt).getTime() - Date.now();
  const absHours = Math.max(1, Math.round(Math.abs(diffMs) / 3600000));
  if (breached || diffMs < 0) {
    return `Hors SLA (-${absHours}h)`;
  }
  return `SLA ${absHours}h restantes`;
}
