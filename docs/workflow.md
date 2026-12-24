# Workflow Pengembangan & AI-Assisted

## 1. Aturan Main (Anti-Regresi)
- **Vertical slice first:** 1 PR = 1 fitur utuh (kontrak, API, DB/ledger bila perlu, UI, tes).
- **No blind AI merge:** Agent dipakai untuk mempercepat *boilerplate* (DTO/Zod, repo skeleton, tabel UI, test template), tapi logika FEFO, locking, idempotency, dan validasi wajib di-review manusia.
- **File guard:** Pastikan `rancangan-sistem-inventory.md` tetap di-ignore Git.

## 2. Skrip Wajib di Root `package.json`
- `pnpm typecheck` — cek tipe seluruh workspace
- `pnpm lint` — ESLint + batas impor (`shared/` tidak boleh impor `features/`)
- `pnpm test:unit` — unit test domain murni (`fefo-allocator`, state machine, `decimal.js`)
- `pnpm test:int` — integration test ke PostgreSQL ephemeral (migrasi + ledger + constraint)
- `pnpm db:up` / `pnpm db:reset` — jalankan/reset DB lokal
- `pnpm db:codegen` — regenerasi tipe Kysely setelah migrasi

## 3. Prompting Agent untuk Boilerplate (Standar)
Saat meminta agent membuat *boilerplate* fitur baru, sertakan 4 batas ini:
1. **Kontrak dulu:** Pakai schema & enum dari `packages/contracts`; qty/uang string -> `Decimal` (`.toFixed(4)`).
2. **Batas arsitektur:** Ikuti 4 lapisan backend & `features/<name>/` di frontend.
3. **Konsistensi mutasi:** Sertakan `Idempotency-Key`, transaksi tunggal, `audit_logs`, dan error `{ code, message, details }`.
4. **Kelengkapan UI:** Sertakan 6 kondisi (loading, empty, error, timeout, conflict, forbidden) tanpa *optimistic update* stok.

## 4. Checklist PR (Definition of Done)
- [ ] Validasi Zod & RBAC aktif di backend
- [ ] Constraint/migrasi DB + `db:codegen` sinkron (jika ada perubahan schema)
- [ ] `stock_movements` & `audit_logs` tercatat dalam transaksi yang sama (jika mutasi)
- [ ] Unit/integration test relevan lulus
- [ ] 6 kondisi UI + `tabular-nums` + format tanggal `Asia/Jakarta` terpenuhi
- [ ] Tidak ada secret, log sensitif, atau fitur di luar Fase 1

## 5. Rilis & Deploy
- **PR / Branch:** CI (`typecheck`, `lint`, `build`, `test:unit`, + `test:int` pada fitur stok).
- **Staging:** *Auto-deploy* setelah CI hijau; migrasi dijalankan terverifikasi.
- **Production:** *Manual trigger* / *approval*, backup/PITR siap, cek rekonsiliasi setelah rilis.