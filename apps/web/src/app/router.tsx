import type { ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LoginPage } from '../features/auth';
import { CatalogPage } from '../features/catalog';
import { CustomersPage } from '../features/customers';
import { Badge, EmptyState } from '../shared/ui';
import { DashboardLayout } from './layouts/DashboardLayout';
import { useAuth, type UserRole } from './providers';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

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

interface StagePageProps {
  title: string;
  stage: string;
  description: string;
}

function StageStatusPage({ title, stage, description }: StagePageProps) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <h1 style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600, margin: 0 }}>{title}</h1>
        <Badge tone="primary">{stage}</Badge>
      </div>
      <EmptyState title="Modul belum dibuka di UI" description={description} />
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
      {
        path: 'stocks',
        element: (
          <StageStatusPage
            title="Stok"
            stage="Tahap 3"
            description="Monitoring saldo per produk & batch serta peringatan kedaluwarsa 30 hari."
          />
        ),
      },
      {
        path: 'documents',
        element: (
          <StageStatusPage
            title="Dokumen Stok"
            stage="Tahap 3"
            description="Pencatatan barang masuk (batch, expiry, harga beli), barang keluar, adjustment, dan reversal."
          />
        ),
      },
      {
        path: 'transfers',
        element: (
          <StageStatusPage
            title="Transfer Antar Gudang"
            stage="Tahap 3"
            description="Transfer stok per batch antar gudang beserta proses terima penuh."
          />
        ),
      },
      {
        path: 'orders',
        element: (
          <StageStatusPage
            title="Pesanan"
            stage="Tahap 4"
            description="Alur pesanan manual: draft, konfirmasi reservasi FEFO, kirim, selesai, dan batal."
          />
        ),
      },
      {
        path: 'customers',
        element: <CustomersPage />,
      },
      {
        path: 'opname',
        element: (
          <StageStatusPage
            title="Stok Opname"
            stage="Tahap 5"
            description="Perhitungan fisik tanpa melihat qty sistem (blind count), tinjau selisih, dan persetujuan."
          />
        ),
      },
      {
        path: 'movements',
        element: (
          <StageStatusPage
            title="Riwayat Mutasi"
            stage="Tahap 3"
            description="Audit append-only seluruh pergerakan stok dengan filter tanggal, produk, batch, dan gudang."
          />
        ),
      },
      {
        path: 'catalog',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <CatalogPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'users',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <StageStatusPage
              title="Pengguna"
              stage="Tahap 2"
              description="Pengelolaan akun Admin & Supervisor."
            />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
