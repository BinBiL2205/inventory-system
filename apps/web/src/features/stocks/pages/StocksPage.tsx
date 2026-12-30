import { useQuery } from '@tanstack/react-query';
import { formatUiError } from '../../../shared/api/error-message';
import { Badge, EmptyState, ErrorBanner } from '../../../shared/ui';
import { formatJakartaDate, formatTabularDecimal } from '../../../shared/utils/format';
import { listStocks } from '../api/stocks.api';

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

export function StocksPage() {
  const stocksQuery = useQuery({ queryKey: ['stocks'], queryFn: listStocks });

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600, margin: '0 0 4px' }}>
          Stok
        </h1>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)' }}>
          Saldo stok per produk, gudang, dan batch (diurutkan FEFO).
        </p>
      </div>

      {stocksQuery.isError && (
        <ErrorBanner {...formatUiError(stocksQuery.error, 'Gagal memuat data stok.')} />
      )}

      {stocksQuery.isLoading && (
        <p style={{ color: 'var(--color-muted)' }}>Memuat data stok...</p>
      )}

      {stocksQuery.data && stocksQuery.data.length === 0 && (
        <EmptyState
          title="Belum ada stok tercatat"
          description="Catat barang masuk di menu Dokumen Stok untuk menambahkan saldo dan batch."
        />
      )}

      {stocksQuery.data && stocksQuery.data.length > 0 && (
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
                <th style={tableCellStyle}>SKU</th>
                <th style={tableCellStyle}>Produk</th>
                <th style={tableCellStyle}>Gudang</th>
                <th style={tableCellStyle}>No. Batch</th>
                <th style={tableCellStyle}>Kedaluwarsa</th>
                <th style={numericCellStyle}>Harga Beli</th>
                <th style={numericCellStyle}>On Hand</th>
                <th style={numericCellStyle}>Reserved</th>
                <th style={numericCellStyle}>Tersedia</th>
              </tr>
            </thead>
            <tbody>
              {stocksQuery.data.map((row) => (
                <tr key={`${row.batch_id}-${row.warehouse_id}`}>
                  <td style={tableCellStyle}>{row.sku}</td>
                  <td style={tableCellStyle}>{row.product_name}</td>
                  <td style={tableCellStyle}>
                    <Badge tone={row.warehouse_type === 'quarantine' ? 'warning' : 'neutral'}>
                      {row.warehouse_code}
                    </Badge>
                  </td>
                  <td style={tableCellStyle}>{row.batch_number}</td>
                  <td style={tableCellStyle}>{formatJakartaDate(row.expiry_date)}</td>
                  <td style={numericCellStyle} className="tabular-nums">
                    {formatTabularDecimal(row.unit_cost)}
                  </td>
                  <td style={numericCellStyle} className="tabular-nums">
                    {formatTabularDecimal(row.on_hand)}
                  </td>
                  <td style={numericCellStyle} className="tabular-nums">
                    {formatTabularDecimal(row.reserved)}
                  </td>
                  <td style={{ ...numericCellStyle, fontWeight: 600 }} className="tabular-nums">
                    {formatTabularDecimal(row.available)} {row.base_unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
