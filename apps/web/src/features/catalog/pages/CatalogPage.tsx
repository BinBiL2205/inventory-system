import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { formatUiError } from '../../../shared/api/error-message';
import { Badge, Button, EmptyState, ErrorBanner, Input } from '../../../shared/ui';
import {
  createProduct,
  createWarehouse,
  listProducts,
  listWarehouses,
} from '../api/catalog.api';

type TabKey = 'warehouses' | 'products';

const tableCellStyle: React.CSSProperties = {
  padding: '0 12px',
  height: 'var(--table-row-height)',
  borderBottom: '1px solid var(--color-border)',
  fontSize: 13,
  textAlign: 'left',
};

export function CatalogPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<TabKey>('warehouses');

  // Warehouse form state
  const [whCode, setWhCode] = useState('');
  const [whName, setWhName] = useState('');
  const [whType, setWhType] = useState<'normal' | 'quarantine'>('normal');

  // Product form state
  const [sku, setSku] = useState('');
  const [prodName, setProdName] = useState('');
  const [baseUnit, setBaseUnit] = useState('pcs');

  const warehousesQuery = useQuery({ queryKey: ['warehouses'], queryFn: listWarehouses });
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: listProducts });

  const createWarehouseMutation = useMutation({
    mutationFn: createWarehouse,
    onSuccess: () => {
      setWhCode('');
      setWhName('');
      setWhType('normal');
      void queryClient.invalidateQueries({ queryKey: ['warehouses'] });
    },
  });

  const createProductMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      setSku('');
      setProdName('');
      setBaseUnit('pcs');
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });

  function handleCreateWarehouse(e: FormEvent) {
    e.preventDefault();
    createWarehouseMutation.mutate({ code: whCode.trim(), name: whName.trim(), type: whType });
  }

  function handleCreateProduct(e: FormEvent) {
    e.preventDefault();
    createProductMutation.mutate({ sku: sku.trim(), name: prodName.trim(), base_unit: baseUnit.trim() });
  }

  function formatError(err: unknown) {
    return formatUiError(err, 'Gagal memuat atau menyimpan data master.');
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600, margin: '0 0 4px' }}>
          Master Data
        </h1>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)' }}>
          Kelola daftar gudang dan produk (khusus Admin).
        </p>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant={tab === 'warehouses' ? 'primary' : 'secondary'} onClick={() => setTab('warehouses')}>
          Gudang
        </Button>
        <Button variant={tab === 'products' ? 'primary' : 'secondary'} onClick={() => setTab('products')}>
          Produk
        </Button>
      </div>

      {tab === 'warehouses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <form
            onSubmit={handleCreateWarehouse}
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
            <Input id="wh-code" label="Kode Gudang" placeholder="GDG-02" required value={whCode} onChange={(e) => setWhCode(e.target.value)} />
            <Input id="wh-name" label="Nama Gudang" placeholder="Gudang Cabang" required value={whName} onChange={(e) => setWhName(e.target.value)} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label htmlFor="wh-type" style={{ fontSize: 13, fontWeight: 500 }}>Tipe</label>
              <select
                id="wh-type"
                value={whType}
                onChange={(e) => setWhType(e.target.value as 'normal' | 'quarantine')}
                style={{
                  padding: '8px 10px',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                  fontSize: 14,
                }}
              >
                <option value="normal">Normal</option>
                <option value="quarantine">Karantina</option>
              </select>
            </div>
            <Button type="submit" disabled={createWarehouseMutation.isPending}>
              {createWarehouseMutation.isPending ? 'Menyimpan...' : 'Tambah Gudang'}
            </Button>
          </form>

          {createWarehouseMutation.isError && <ErrorBanner {...formatError(createWarehouseMutation.error)} />}
          {warehousesQuery.isError && <ErrorBanner {...formatError(warehousesQuery.error)} />}
          {warehousesQuery.isLoading && <p style={{ color: 'var(--color-muted)' }}>Memuat daftar gudang...</p>}

          {warehousesQuery.data && warehousesQuery.data.length === 0 && (
            <EmptyState title="Belum ada gudang" description="Tambahkan gudang pertama menggunakan form di atas." />
          )}

          {warehousesQuery.data && warehousesQuery.data.length > 0 && (
            <div style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--color-bg)' }}>
                    <th style={tableCellStyle}>Kode</th>
                    <th style={tableCellStyle}>Nama</th>
                    <th style={tableCellStyle}>Tipe</th>
                  </tr>
                </thead>
                <tbody>
                  {warehousesQuery.data.map((wh) => (
                    <tr key={wh.id}>
                      <td style={tableCellStyle}>{wh.code}</td>
                      <td style={tableCellStyle}>{wh.name}</td>
                      <td style={tableCellStyle}>
                        <Badge tone={wh.type === 'quarantine' ? 'warning' : 'success'}>
                          {wh.type === 'quarantine' ? 'Karantina' : 'Normal'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'products' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <form
            onSubmit={handleCreateProduct}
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
            <Input id="prod-sku" label="SKU" placeholder="PRD-002" required value={sku} onChange={(e) => setSku(e.target.value)} />
            <Input id="prod-name" label="Nama Produk" placeholder="Nama produk" required value={prodName} onChange={(e) => setProdName(e.target.value)} />
            <Input id="prod-unit" label="Satuan Dasar" placeholder="pcs" required value={baseUnit} onChange={(e) => setBaseUnit(e.target.value)} />
            <Button type="submit" disabled={createProductMutation.isPending}>
              {createProductMutation.isPending ? 'Menyimpan...' : 'Tambah Produk'}
            </Button>
          </form>

          {createProductMutation.isError && <ErrorBanner {...formatError(createProductMutation.error)} />}
          {productsQuery.isError && <ErrorBanner {...formatError(productsQuery.error)} />}
          {productsQuery.isLoading && <p style={{ color: 'var(--color-muted)' }}>Memuat daftar produk...</p>}

          {productsQuery.data && productsQuery.data.length === 0 && (
            <EmptyState title="Belum ada produk" description="Tambahkan produk pertama menggunakan form di atas." />
          )}

          {productsQuery.data && productsQuery.data.length > 0 && (
            <div style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--color-bg)' }}>
                    <th style={tableCellStyle}>SKU</th>
                    <th style={tableCellStyle}>Nama</th>
                    <th style={tableCellStyle}>Satuan Dasar</th>
                    <th style={tableCellStyle}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {productsQuery.data.map((prod) => (
                    <tr key={prod.id}>
                      <td style={tableCellStyle}>{prod.sku}</td>
                      <td style={tableCellStyle}>{prod.name}</td>
                      <td style={tableCellStyle}>{prod.base_unit}</td>
                      <td style={tableCellStyle}>
                        <Badge tone={prod.is_active ? 'success' : 'neutral'}>
                          {prod.is_active ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
