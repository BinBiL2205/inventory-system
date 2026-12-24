/**
 * Kerangka job harian:
 * 1. Rekonsiliasi saldo `stock_balances` vs `SUM(stock_movements.qty_delta)`.
 * 2. Pembersihan TTL `idempotency_keys` (lebih dari 24-72 jam).
 */
export async function runDailyReconciliation(): Promise<void> {
  // Implementasi pada Tahap 5 (Hardening).
}
