export type Role = 'EMPLOYEE' | 'AGENT' | 'ADMIN';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING_USER' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface UserSummary {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  department: string;
  enabled: boolean;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresInMs: number;
  user: UserSummary;
}

export interface Category {
  id: number;
  name: string;
  code: string;
  description: string | null;
  slaHours: number;
}

export interface Ticket {
  id: number;
  ticketKey: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  categoryId: number;
  categoryName: string;
  categoryCode: string;
  categorySlaHours: number;
  requester: UserSummary;
  assignee: UserSummary | null;
  slaDueAt: string;
  slaBreached: boolean;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TicketComment {
  id: number;
  ticketId: number;
  content: string;
  internalNote: boolean;
  author: UserSummary;
  createdAt: string;
}

export interface DashboardSummary {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  waitingUserTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  slaBreachedCount: number;
  slaCompliancePercent: number;
  byStatus: Record<TicketStatus, number>;
  byPriority: Record<TicketPriority, number>;
  recentTickets: Ticket[];
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
