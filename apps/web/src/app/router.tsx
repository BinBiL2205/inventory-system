import type { ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LoginPage } from '../features/auth';
import { DashboardLayout } from './layouts/DashboardLayout';
import { useAuth, type UserRole } from './providers';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

/**
 * Kerangka ProtectedRoute.
 * Catatan: pada tahap scaffolding ini belum memblokir akses sampai fitur Auth selesai.
 */
function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user } = useAuth();

  if (user && allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div style={{ padding: 24 }}>
        <h2 style={{ fontSize: 18, margin: '0 0 8px' }}>Akses Ditolak</h2>
        <p style={{ color: 'var(--color-muted)', margin: 0 }}>
          Anda tidak memiliki izin untuk membuka halaman ini.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <section>
      <h1 style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600, margin: '0 0 8px' }}>
        {title}
      </h1>
      <p style={{ color: 'var(--color-muted)', margin: 0 }}>
        Halaman ini belum diimplementasikan (kerangka Fase 1).
      </p>
    </section>
  );
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/stocks" replace /> },
      { path: 'stocks', element: <PlaceholderPage title="Stok" /> },
      { path: 'documents', element: <PlaceholderPage title="Dokumen Stok" /> },
      { path: 'transfers', element: <PlaceholderPage title="Transfer Antar Gudang" /> },
      { path: 'orders', element: <PlaceholderPage title="Pesanan" /> },
      { path: 'customers', element: <PlaceholderPage title="Pelanggan" /> },
      { path: 'opname', element: <PlaceholderPage title="Stok Opname" /> },
      { path: 'movements', element: <PlaceholderPage title="Riwayat Mutasi" /> },
      {
        path: 'catalog',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <PlaceholderPage title="Master Data" />
          </ProtectedRoute>
        ),
      },
      {
        path: 'users',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <PlaceholderPage title="Pengguna" />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
