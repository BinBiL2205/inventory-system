import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { formatUiError } from '../../../shared/api/error-message';
import { Button, EmptyState, ErrorBanner, Input } from '../../../shared/ui';
import { createCustomer, listCustomers } from '../api/customers.api';

const tableCellStyle: React.CSSProperties = {
  padding: '0 12px',
  height: 'var(--table-row-height)',
  borderBottom: '1px solid var(--color-border)',
  fontSize: 13,
  textAlign: 'left',
};

export function CustomersPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const customersQuery = useQuery({ queryKey: ['customers'], queryFn: listCustomers });

  const createMutation = useMutation({
    mutationFn: createCustomer,
    onSuccess: () => {
      setName('');
      setPhone('');
      setAddress('');
      void queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    createMutation.mutate({
      name: name.trim(),
      phone: phone.trim() || undefined,
      address: address.trim() || undefined,
    });
  }

  function formatError(err: unknown) {
    return formatUiError(err, 'Gagal memuat atau menyimpan pelanggan.');
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600, margin: '0 0 4px' }}>
          Pelanggan
        </h1>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)' }}>
          Daftar pelanggan untuk pencatatan pesanan manual.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          gap: 12,
          padding: 16,
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius)',
        }}
      >
        <Input id="cust-name" label="Nama Pelanggan" placeholder="Toko Maju" required value={name} onChange={(e) => setName(e.target.value)} />
        <Input id="cust-phone" label="Telepon" placeholder="08123456789" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Input id="cust-address" label="Alamat" placeholder="Jl. Contoh No. 1" value={address} onChange={(e) => setAddress(e.target.value)} />
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? 'Menyimpan...' : 'Tambah Pelanggan'}
        </Button>
      </form>

      {createMutation.isError && <ErrorBanner {...formatError(createMutation.error)} />}
      {customersQuery.isError && <ErrorBanner {...formatError(customersQuery.error)} />}
      {customersQuery.isLoading && <p style={{ color: 'var(--color-muted)' }}>Memuat daftar pelanggan...</p>}

      {customersQuery.data && customersQuery.data.length === 0 && (
        <EmptyState title="Belum ada pelanggan" description="Tambahkan pelanggan pertama menggunakan form di atas." />
      )}

      {customersQuery.data && customersQuery.data.length > 0 && (
        <div style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-bg)' }}>
                <th style={tableCellStyle}>Nama</th>
                <th style={tableCellStyle}>Telepon</th>
                <th style={tableCellStyle}>Alamat</th>
              </tr>
            </thead>
            <tbody>
              {customersQuery.data.map((cust) => (
                <tr key={cust.id}>
                  <td style={tableCellStyle}>{cust.name}</td>
                  <td style={tableCellStyle}>{cust.phone ?? '-'}</td>
                  <td style={tableCellStyle}>{cust.address ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
