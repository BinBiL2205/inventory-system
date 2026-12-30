import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { formatUiError } from '../../../shared/api/error-message';
import { useIdempotencyKey } from '../../../shared/hooks/useIdempotencyKey';
import { Button, ErrorBanner, Input } from '../../../shared/ui';
import { listProducts, listWarehouses } from '../../catalog';
import { createReceipt, type ReceiptResponse } from '../api/documents.api';

export function DocumentsPage() {
  const queryClient = useQueryClient();
  const { getKey, resetKey } = useIdempotencyKey();

  const warehousesQuery = useQuery({ queryKey: ['warehouses'], queryFn: listWarehouses });
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: listProducts });

  const [warehouseId, setWarehouseId] = useState('');
  const [productId, setProductId] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [unitCost, setUnitCost] = useState('0');
  const [qty, setQty] = useState('1');
  const [unit, setUnit] = useState('pcs');
  const [reason, setReason] = useState('');
  const [lastReceipt, setLastReceipt] = useState<ReceiptResponse | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      createReceipt(
        {
          target_warehouse_id: warehouseId,
          reason: reason.trim() || undefined,
          lines: [
            {
              product_id: productId,
              batch_number: batchNumber.trim(),
              expiry_date: expiryDate,
              unit_cost: unitCost.trim(),
              qty: qty.trim(),
              unit: unit.trim(),
              factor: '1.0000',
            },
          ],
        },
        getKey(),
      ),
    onSuccess: (data) => {
      resetKey();
      setLastReceipt(data);
      setBatchNumber('');
      setQty('1');
      setReason('');
      void queryClient.invalidateQueries({ queryKey: ['stocks'] });
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLastReceipt(null);
    mutation.mutate();
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 720 }}>
      <div>
        <h1 style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600, margin: '0 0 4px' }}>
          Dokumen Stok — Barang Masuk
        </h1>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)' }}>
          Catat penerimaan barang baru beserta nomor batch, tanggal kedaluwarsa, dan harga beli.
        </p>
      </div>

      {lastReceipt && (
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--color-success)',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-success)',
            fontSize: 13,
          }}
        >
          Berhasil mem-posting dokumen <strong>{lastReceipt.document.number}</strong> (operation:{' '}
          <code>{lastReceipt.operation_id}</code>).
        </div>
      )}

      {mutation.isError && (
        <ErrorBanner {...formatUiError(mutation.error, 'Gagal menyimpan barang masuk.')} />
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 14,
          padding: 20,
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label htmlFor="rc-warehouse" style={{ fontSize: 13, fontWeight: 500 }}>
            Gudang Tujuan
          </label>
          <select
            id="rc-warehouse"
            required
            value={warehouseId}
            onChange={(e) => {
              resetKey();
              setWarehouseId(e.target.value);
            }}
            style={{
              padding: '8px 10px',
              borderRadius: 'var(--radius)',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-surface)',
              fontSize: 14,
            }}
          >
            <option value="">Pilih gudang...</option>
            {warehousesQuery.data?.map((wh) => (
              <option key={wh.id} value={wh.id}>
                {wh.code} — {wh.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label htmlFor="rc-product" style={{ fontSize: 13, fontWeight: 500 }}>
            Produk
          </label>
          <select
            id="rc-product"
            required
            value={productId}
            onChange={(e) => {
              resetKey();
              const selectedId = e.target.value;
              setProductId(selectedId);
              const found = productsQuery.data?.find((p) => p.id === selectedId);
              if (found) setUnit(found.base_unit);
            }}
            style={{
              padding: '8px 10px',
              borderRadius: 'var(--radius)',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-surface)',
              fontSize: 14,
            }}
          >
            <option value="">Pilih produk...</option>
            {productsQuery.data?.map((prod) => (
              <option key={prod.id} value={prod.id}>
                {prod.sku} — {prod.name}
              </option>
            ))}
          </select>
        </div>

        <Input
          id="rc-batch"
          label="Nomor Batch"
          placeholder="BATCH-2026-001"
          required
          value={batchNumber}
          onChange={(e) => {
            resetKey();
            setBatchNumber(e.target.value);
          }}
        />

        <Input
          id="rc-expiry"
          label="Tanggal Kedaluwarsa"
          type="date"
          required
          value={expiryDate}
          onChange={(e) => {
            resetKey();
            setExpiryDate(e.target.value);
          }}
        />

        <Input
          id="rc-cost"
          label="Harga Beli (per satuan dasar)"
          placeholder="15000.0000"
          required
          value={unitCost}
          onChange={(e) => {
            resetKey();
            setUnitCost(e.target.value);
          }}
        />

        <Input
          id="rc-qty"
          label={`Jumlah (${unit})`}
          placeholder="10"
          required
          value={qty}
          onChange={(e) => {
            resetKey();
            setQty(e.target.value);
          }}
        />

        <Input
          id="rc-reason"
          label="Catatan (opsional)"
          placeholder="PO-001"
          value={reason}
          onChange={(e) => {
            resetKey();
            setReason(e.target.value);
          }}
        />

        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <Button type="submit" disabled={mutation.isPending} style={{ width: '100%' }}>
            {mutation.isPending ? 'Memproses...' : 'Simpan Barang Masuk'}
          </Button>
        </div>
      </form>
    </section>
  );
}
