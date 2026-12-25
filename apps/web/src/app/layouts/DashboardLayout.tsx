import {
  ArrowLeftRight,
  Boxes,
  ClipboardCheck,
  ClipboardList,
  Contact,
  History,
  LogOut,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  Warehouse,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { logoutRequest } from '../../features/auth';
import { useAuth } from '../providers';

const OPERATIONAL_ITEMS = [
  { to: '/stocks', label: 'Stok', icon: Boxes },
  { to: '/documents', label: 'Dokumen Stok', icon: Package },
  { to: '/transfers', label: 'Transfer', icon: ArrowLeftRight },
  { to: '/orders', label: 'Pesanan', icon: ClipboardList },
  { to: '/customers', label: 'Pelanggan', icon: Contact },
  { to: '/opname', label: 'Opname', icon: ClipboardCheck },
  { to: '/movements', label: 'Riwayat Mutasi', icon: History },
] as const;

const ADMIN_ITEMS = [
  { to: '/catalog', label: 'Master Data', icon: Warehouse },
  { to: '/users', label: 'Pengguna', icon: Users },
] as const;

export function DashboardLayout() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  async function handleLogout() {
    try {
      await logoutRequest();
    } finally {
      setUser(null);
      navigate('/login', { replace: true });
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-bg)' }}>
      <aside
        style={{
          width: collapsed ? 64 : 'var(--sidebar-width)',
          flexShrink: 0,
          backgroundColor: 'var(--color-surface)',
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 160ms ease',
        }}
      >
        {/* Header brand + tombol collapse */}
        <div
          style={{
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            padding: collapsed ? '0 8px' : '0 12px 0 16px',
            borderBottom: '1px solid var(--color-border)',
            gap: 8,
          }}
        >
          {!collapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 'var(--radius)',
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Boxes size={16} strokeWidth={1.75} />
              </div>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'var(--color-text)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                Inventory
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              borderRadius: 'var(--radius)',
              border: '1px solid transparent',
              background: 'transparent',
              color: 'var(--color-muted)',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {collapsed ? (
              <PanelLeftOpen size={16} strokeWidth={1.75} />
            ) : (
              <PanelLeftClose size={16} strokeWidth={1.75} />
            )}
          </button>
        </div>

        {/* Navigation groups */}
        <nav
          style={{
            flex: 1,
            padding: '12px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            overflowY: 'auto',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {!collapsed && (
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: 'var(--color-muted)',
                  padding: '0 10px 6px',
                }}
              >
                Operasional
              </div>
            )}
            {OPERATIONAL_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  gap: 10,
                  padding: collapsed ? '9px 0' : '8px 10px',
                  borderRadius: 'var(--radius)',
                  textDecoration: 'none',
                  fontSize: 13,
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'var(--color-surface)' : 'var(--color-text)',
                  backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
                  whiteSpace: 'nowrap',
                })}
              >
                <Icon size={16} strokeWidth={1.75} style={{ flexShrink: 0 }} />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {!collapsed && (
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: 'var(--color-muted)',
                  padding: '0 10px 6px',
                }}
              >
                Administrasi
              </div>
            )}
            {ADMIN_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  gap: 10,
                  padding: collapsed ? '9px 0' : '8px 10px',
                  borderRadius: 'var(--radius)',
                  textDecoration: 'none',
                  fontSize: 13,
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'var(--color-surface)' : 'var(--color-text)',
                  backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
                  whiteSpace: 'nowrap',
                })}
              >
                <Icon size={16} strokeWidth={1.75} style={{ flexShrink: 0 }} />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Footer user + Logout */}
        <div
          style={{
            padding: collapsed ? '10px 8px' : '12px',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {!collapsed && user && (
            <div style={{ padding: '0 4px', minWidth: 0 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: 'var(--color-text)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user.email}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--color-muted)',
                  textTransform: 'capitalize',
                }}
              >
                {user.role}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            title="Keluar"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: 10,
              width: '100%',
              padding: collapsed ? '8px 0' : '8px 10px',
              borderRadius: 'var(--radius)',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text)',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <LogOut size={15} strokeWidth={1.75} />
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: 24, minWidth: 0 }}>
        <Outlet />
      </main>
    </div>
  );
}
