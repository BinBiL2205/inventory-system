import {
  ArrowLeftRight,
  Boxes,
  ClipboardCheck,
  ClipboardList,
  Contact,
  History,
  Package,
  Users,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/stocks', label: 'Stok', icon: Boxes },
  { to: '/documents', label: 'Dokumen Stok', icon: Package },
  { to: '/transfers', label: 'Transfer', icon: ArrowLeftRight },
  { to: '/orders', label: 'Pesanan', icon: ClipboardList },
  { to: '/customers', label: 'Pelanggan', icon: Contact },
  { to: '/opname', label: 'Opname', icon: ClipboardCheck },
  { to: '/movements', label: 'Riwayat Mutasi', icon: History },
  { to: '/catalog', label: 'Master Data', icon: Package },
  { to: '/users', label: 'Pengguna', icon: Users },
] as const;

export function DashboardLayout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-bg)' }}>
      <aside
        style={{
          width: 'var(--sidebar-width)',
          flexShrink: 0,
          backgroundColor: 'var(--color-surface)',
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          padding: '16px 12px',
          gap: 16,
        }}
      >
        <div
          style={{
            fontSize: 15,
            fontWeight: 600,
            color: 'var(--color-text)',
            padding: '4px 8px',
          }}
        >
          Inventory Internal
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                borderRadius: 'var(--radius)',
                textDecoration: 'none',
                fontSize: 13,
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--color-surface)' : 'var(--color-text)',
                backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
              })}
            >
              <Icon size={16} strokeWidth={1.75} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main style={{ flex: 1, padding: 24, minWidth: 0 }}>
        <Outlet />
      </main>
    </div>
  );
}
