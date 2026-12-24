export const MovementType = {
  RECEIPT: 'receipt',
  ISSUE: 'issue',
  TRANSFER_OUT: 'transfer_out',
  TRANSFER_IN: 'transfer_in',
  ADJUSTMENT: 'adjustment',
  OPNAME: 'opname',
  ORDER_SHIP: 'order_ship',
  REVERSAL: 'reversal',
} as const;

export type MovementType = (typeof MovementType)[keyof typeof MovementType];

export const MOVEMENT_TYPE_VALUES = [
  MovementType.RECEIPT,
  MovementType.ISSUE,
  MovementType.TRANSFER_OUT,
  MovementType.TRANSFER_IN,
  MovementType.ADJUSTMENT,
  MovementType.OPNAME,
  MovementType.ORDER_SHIP,
  MovementType.REVERSAL,
] as const;

export type BadgeTone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

export interface MovementTypeMeta {
  label: string;
  tone: BadgeTone;
}

/**
 * Metadata tunggal untuk label dan warna badge UI.
 * Selaras dengan token warna di rancangan UI:
 * primary (#0F5C73), success (#1E6B45), warning (#8A5300), danger (#B42318).
 */
export const MOVEMENT_TYPE_META: Record<MovementType, MovementTypeMeta> = {
  [MovementType.RECEIPT]: {
    label: 'Barang Masuk',
    tone: 'success',
  },
  [MovementType.ISSUE]: {
    label: 'Barang Keluar',
    tone: 'danger',
  },
  [MovementType.TRANSFER_OUT]: {
    label: 'Transfer Keluar',
    tone: 'warning',
  },
  [MovementType.TRANSFER_IN]: {
    label: 'Transfer Masuk',
    tone: 'primary',
  },
  [MovementType.ADJUSTMENT]: {
    label: 'Penyesuaian',
    tone: 'warning',
  },
  [MovementType.OPNAME]: {
    label: 'Stok Opname',
    tone: 'primary',
  },
  [MovementType.ORDER_SHIP]: {
    label: 'Kirim Pesanan',
    tone: 'neutral',
  },
  [MovementType.REVERSAL]: {
    label: 'Pembalikan',
    tone: 'danger',
  },
};
