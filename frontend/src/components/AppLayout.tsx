import { useEffect, useState } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import HealthAndSafetyOutlinedIcon from '@mui/icons-material/HealthAndSafetyOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { ROLE_COLORS, ROLE_LABELS } from '../labels';
import { SIDEBAR_WIDTH } from '../theme';
import type { Category } from '../types';
import { CreateTicketDialog } from './CreateTicketDialog';

interface NavItem {
  label: string;
  path: string;
  icon: typeof DashboardOutlinedIcon;
  adminOnly?: boolean;
}

const MAIN_ITEMS: NavItem[] = [
  { label: 'Tableau de bord', path: '/', icon: DashboardOutlinedIcon },
  { label: 'Tickets & Incidents', path: '/tickets', icon: ConfirmationNumberOutlinedIcon },
  { label: 'État API & Santé', path: '/status', icon: HealthAndSafetyOutlinedIcon },
];

const ADMIN_ITEMS: NavItem[] = [
  { label: 'Catégories & SLA', path: '/admin/categories', icon: CategoryOutlinedIcon, adminOnly: true },
  { label: 'Utilisateurs', path: '/admin/users', icon: GroupOutlinedIcon, adminOnly: true },
];

function getPageTitle(pathname: string): string {
  if (pathname === '/') return 'Tableau de bord ITSM';
  if (pathname === '/tickets') return 'Gestion des tickets';
  if (pathname.startsWith('/tickets/')) return 'Détail du ticket';
  if (pathname === '/admin/categories') return 'Catégories & SLA';
  if (pathname === '/admin/users') return 'Gestion des utilisateurs';
  if (pathname === '/status') return "État de l'API";
  return 'Helpdesk Pro';
}

export function AppLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api.get<Category[]>('/api/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  if (!user) return null;

  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const renderNav = (items: NavItem[]) =>
    items
      .filter((i) => !i.adminOnly || isAdmin)
      .map((item) => {
        const Icon = item.icon;
        const active =
          item.path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.path);
        return (
          <ListItemButton
            key={item.path}
            component={RouterLink}
            to={item.path}
            selected={active}
            onClick={() => setMobileOpen(false)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              color: active ? '#FFFFFF' : '#CBD5E1',
              '&.Mui-selected': { bgcolor: 'rgba(14, 165, 233, 0.22)' },
              '&.Mui-selected:hover': { bgcolor: 'rgba(14, 165, 233, 0.30)' },
              '&:hover': { bgcolor: 'rgba(148, 163, 184, 0.12)' },
            }}
          >
            <ListItemIcon sx={{ color: active ? '#38BDF8' : '#94A3B8', minWidth: 38 }}>
              <Icon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary={
                <Typography component="span" sx={{ fontSize: 14, fontWeight: active ? 700 : 500 }}>
                  {item.label}
                </Typography>
              }
            />
          </ListItemButton>
        );
      });

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#0B1324', color: '#E2E8F0' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2.5, py: 2.25 }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 2.25,
            background: 'linear-gradient(135deg, #0F4C81 0%, #0284C7 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
          }}
        >
          <SupportAgentIcon fontSize="small" />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: 17, color: '#F8FAFC', lineHeight: 1.1 }}>
            Helpdesk Pro
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: '#94A3B8' }}>
            Service Desk &amp; SLA
          </Typography>
        </Box>
        {isMobile && (
          <IconButton onClick={() => setMobileOpen(false)} sx={{ ml: 'auto', color: '#94A3B8' }}>
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Box>
      <Divider sx={{ borderColor: 'rgba(148,163,184,0.14)' }} />

      <Box sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
        <Typography sx={{ px: 1.5, mb: 0.75, fontSize: 10.5, fontWeight: 700, letterSpacing: 1, color: '#64748B', textTransform: 'uppercase' }}>
          Centre de support
        </Typography>
        <List disablePadding>{renderNav(MAIN_ITEMS)}</List>

        {isAdmin && (
          <>
            <Typography sx={{ px: 1.5, mt: 2.5, mb: 0.75, fontSize: 10.5, fontWeight: 700, letterSpacing: 1, color: '#64748B', textTransform: 'uppercase' }}>
              Administration
            </Typography>
            <List disablePadding>{renderNav(ADMIN_ITEMS)}</List>
          </>
        )}
      </Box>

      <Box sx={{ p: 1.75, borderTop: '1px solid rgba(148,163,184,0.14)' }}>
        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#F8FAFC' }} noWrap>
          {user.fullName}
        </Typography>
        <Typography sx={{ fontSize: 11, color: '#94A3B8' }} noWrap>
          {user.department} · {ROLE_LABELS[user.role]}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? mobileOpen : true}
        onClose={() => setMobileOpen(false)}
        sx={{
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH, boxSizing: 'border-box', border: 'none' },
        }}
      >
        {drawerContent}
      </Drawer>

      <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Box
          component="header"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: theme.zIndex.appBar,
            bgcolor: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(10px)',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Toolbar sx={{ gap: 1.5, minHeight: { xs: 60, md: 66 } }}>
            {isMobile && (
              <IconButton onClick={() => setMobileOpen(true)} edge="start">
                <MenuIcon />
              </IconButton>
            )}
            <Typography variant="h4" noWrap>
              {getPageTitle(location.pathname)}
            </Typography>
            <Box sx={{ flexGrow: 1 }} />
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={() => setTicketOpen(true)}
            >
              Nouveau ticket
            </Button>
            <Chip
              size="small"
              label={ROLE_LABELS[user.role]}
              sx={{
                display: { xs: 'none', sm: 'inline-flex' },
                bgcolor: `${ROLE_COLORS[user.role]}14`,
                color: ROLE_COLORS[user.role],
              }}
            />
            <IconButton onClick={(e) => setMenuAnchor(e.currentTarget)} sx={{ p: 0.25 }}>
              <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontSize: 13, fontWeight: 700 }}>
                {initials}
              </Avatar>
            </IconButton>
            <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
              <Box sx={{ px: 2, py: 1, minWidth: 200 }}>
                <Typography variant="subtitle2">{user.fullName}</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {user.email}
                </Typography>
              </Box>
              <Divider />
              <MenuItem
                onClick={() => {
                  setMenuAnchor(null);
                  logout();
                  navigate('/login', { replace: true });
                }}
              >
                <LogoutOutlinedIcon fontSize="small" sx={{ mr: 1.5, color: 'error.main' }} />
                Se déconnecter
              </MenuItem>
            </Menu>
          </Toolbar>
        </Box>

        <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, minWidth: 0 }}>
          <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
            <Outlet />
          </Box>
        </Box>
      </Box>

      <CreateTicketDialog
        open={ticketOpen}
        categories={categories}
        onClose={() => setTicketOpen(false)}
        onCreated={(created) => {
          setTicketOpen(false);
          navigate(`/tickets/${created.id}`);
        }}
      />
    </Box>
  );
}
