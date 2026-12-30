import { MOVEMENT_TYPE_META } from '@repo/contracts';
import { useQuery } from '@tanstack/react-query';
import { formatUiError } from '../../../shared/api/error-message';
import { Badge, EmptyState, ErrorBanner } from '../../../shared/ui';
import { formatJakartaDateTime, formatTabularDecimal } from '../../../shared/utils/format';
import { listMovements } from '../api/movements.api';

const tableCellStyle: React.CSSProperties = {
  padding: '0 12px',
  height: 'var(--table-row-height)',
  borderBottom: '1px solid var(--color-border)',
  fontSize: 13,
  textAlign: 'left',
  whiteSpace: 'nowrap',
};

const numericCellStyle: React.CSSProperties = {
  ...tableCellStyle,
  textAlign: 'right',
};

export function MovementsPage() {
  const movementsQuery = useQuery({ queryKey: ['stock-movements'], queryFn: listMovements });

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600, margin: '0 0 4px' }}>
          Riwayat Mutasi
        </h1>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)' }}>
          Log append-only seluruh pergerakan stok (200 mutasi terbaru).
        </p>
      </div>

      {movementsQuery.isError && (
        <ErrorBanner {...formatUiError(movementsQuery.error, 'Gagal memuat riwayat mutasi.')} />
      )}

      {movementsQuery.isLoading && (
        <p style={{ color: 'var(--color-muted)' }}>Memuat riwayat mutasi...</p>
      )}

      {movementsQuery.data && movementsQuery.data.length === 0 && (
        <EmptyState
          title="Belum ada riwayat mutasi"
          description="Setiap barang masuk, barang keluar, atau transfer akan tercatat di sini."
        />
      )}

      {movementsQuery.data && movementsQuery.data.length > 0 && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius)',
            overflowX: 'auto',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-bg)' }}>
                <th style={tableCellStyle}>Waktu</th>
                <th style={tableCellStyle}>Jenis</th>
                <th style={tableCellStyle}>SKU</th>
                <th style={tableCellStyle}>Produk</th>
                <th style={tableCellStyle}>Batch</th>
                <th style={tableCellStyle}>Gudang</th>
                <th style={numericCellStyle}>Delta Qty</th>
                <th style={tableCellStyle}>Oleh</th>
              </tr>
            </thead>
            <tbody>
              {movementsQuery.data.map((row) => {
                const meta = MOVEMENT_TYPE_META[row.movement_type];
                return (
                  <tr key={row.id}>
                    <td style={tableCellStyle}>{formatJakartaDateTime(row.created_at)}</td>
                    <td style={tableCellStyle}>
                      <Badge tone={meta?.tone ?? 'neutral'}>{meta?.label ?? row.movement_type}</Badge>
                    </td>
                    <td style={tableCellStyle}>{row.sku}</td>
                    <td style={tableCellStyle}>{row.product_name}</td>
                    <td style={tableCellStyle}>{row.batch_number}</td>
                    <td style={tableCellStyle}>{row.warehouse_code}</td>
                    <td style={{ ...numericCellStyle, fontWeight: 600 }} className="tabular-nums">
                      {formatTabularDecimal(row.qty_delta)} {row.base_unit}
                    </td>
                    <td style={tableCellStyle}>{row.created_by_email}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
