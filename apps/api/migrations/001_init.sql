-- 001_init.sql
-- Skema Awal Sistem Inventory Internal (PostgreSQL 15+)
-- Sumber: docs/gemini-code-1798019761398.md (Versi 3)
-- Catatan: Jangan jalankan UPDATE/DELETE oleh akun aplikasi pada stock_movements dan audit_logs.

CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','supervisor')),
  is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE warehouses (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'normal' CHECK (type IN ('normal','quarantine'))
);

CREATE TABLE products (
  id BIGSERIAL PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  base_unit TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE product_units (
  product_id BIGINT NOT NULL REFERENCES products,
  unit TEXT NOT NULL,
  factor NUMERIC(18,4) NOT NULL CHECK (factor > 0),
  PRIMARY KEY (product_id, unit)
);

CREATE TABLE documents (
  id BIGSERIAL PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('receipt','issue','transfer','adjustment','opname')),
  status TEXT NOT NULL CHECK (status IN ('draft','posted','in_transit','completed','cancelled')),
  source_warehouse_id BIGINT REFERENCES warehouses,
  target_warehouse_id BIGINT REFERENCES warehouses,
  reverses_id BIGINT UNIQUE REFERENCES documents,
  reason TEXT,
  version INT NOT NULL DEFAULT 1,
  created_by BIGINT NOT NULL REFERENCES users,
  posted_by BIGINT REFERENCES users,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  posted_at TIMESTAMPTZ,
  CHECK (source_warehouse_id IS NOT NULL OR target_warehouse_id IS NOT NULL),
  CHECK (type <> 'transfer' OR (source_warehouse_id IS NOT NULL
    AND target_warehouse_id IS NOT NULL
    AND source_warehouse_id <> target_warehouse_id))
);

CREATE TABLE batches (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products,
  batch_number TEXT NOT NULL, -- boleh duplikat per product_id
  expiry_date DATE NOT NULL,
  unit_cost NUMERIC(18,4) NOT NULL CHECK (unit_cost >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (id, product_id)
);
CREATE INDEX ON batches (product_id, expiry_date, created_at);

CREATE TABLE document_lines (
  id BIGSERIAL PRIMARY KEY,
  document_id BIGINT NOT NULL REFERENCES documents,
  product_id BIGINT NOT NULL REFERENCES products,
  batch_id BIGINT,
  batch_number TEXT,      -- isian draft untuk batch baru
  expiry_date DATE,
  unit_cost NUMERIC(18,4) CHECK (unit_cost >= 0),
  qty NUMERIC(18,4) NOT NULL CHECK (qty <> 0), -- negatif hanya adjustment
  unit TEXT NOT NULL,
  factor NUMERIC(18,4) NOT NULL CHECK (factor > 0),
  FOREIGN KEY (batch_id, product_id) REFERENCES batches (id, product_id)
);

CREATE TABLE stock_balances (
  batch_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  warehouse_id BIGINT NOT NULL REFERENCES warehouses,
  on_hand NUMERIC(18,4) NOT NULL DEFAULT 0,
  reserved NUMERIC(18,4) NOT NULL DEFAULT 0,
  PRIMARY KEY (batch_id, warehouse_id),
  FOREIGN KEY (batch_id, product_id) REFERENCES batches (id, product_id),
  CHECK (reserved >= 0 AND on_hand >= reserved)
);

CREATE TABLE customers (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  address TEXT
);

CREATE TABLE sales_orders (
  id BIGSERIAL PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  customer_id BIGINT NOT NULL REFERENCES customers,
  warehouse_id BIGINT NOT NULL REFERENCES warehouses,
  status TEXT NOT NULL CHECK (status IN ('draft','confirmed','shipped','completed','cancelled')),
  source TEXT NOT NULL DEFAULT 'manual',
  external_ref TEXT,
  version INT NOT NULL DEFAULT 1,
  created_by BIGINT NOT NULL REFERENCES users,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Default PostgreSQL: mengizinkan banyak NULL untuk pesanan manual (jangan pakai NULLS NOT DISTINCT)
  UNIQUE (source, external_ref)
);

CREATE TABLE sales_order_lines (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES sales_orders,
  product_id BIGINT NOT NULL REFERENCES products,
  qty NUMERIC(18,4) NOT NULL CHECK (qty > 0),
  unit TEXT NOT NULL,
  factor NUMERIC(18,4) NOT NULL CHECK (factor > 0),
  sell_price NUMERIC(18,4) NOT NULL CHECK (sell_price >= 0)
);

CREATE TABLE reservations (
  id BIGSERIAL PRIMARY KEY,
  order_line_id BIGINT NOT NULL REFERENCES sales_order_lines,
  batch_id BIGINT NOT NULL,
  warehouse_id BIGINT NOT NULL,
  qty NUMERIC(18,4) NOT NULL CHECK (qty > 0), -- satuan dasar
  status TEXT NOT NULL CHECK (status IN ('active','fulfilled','released')),
  FOREIGN KEY (batch_id, warehouse_id) REFERENCES stock_balances
);
CREATE UNIQUE INDEX ON reservations (order_line_id, batch_id) WHERE status = 'active';

CREATE TABLE stock_movements (
  id BIGSERIAL PRIMARY KEY,
  operation_id UUID NOT NULL,
  batch_id BIGINT NOT NULL REFERENCES batches,
  warehouse_id BIGINT NOT NULL REFERENCES warehouses,
  qty_delta NUMERIC(18,4) NOT NULL CHECK (qty_delta <> 0),
  movement_type TEXT NOT NULL CHECK (movement_type IN (
    'receipt','issue','transfer_out','transfer_in','adjustment','opname','order_ship','reversal'
  )),
  document_line_id BIGINT REFERENCES document_lines,
  reservation_id BIGINT REFERENCES reservations,
  created_by BIGINT NOT NULL REFERENCES users,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (num_nonnulls(document_line_id, reservation_id) = 1),
  UNIQUE NULLS NOT DISTINCT (operation_id, document_line_id, reservation_id, batch_id, warehouse_id)
);
CREATE INDEX ON stock_movements (batch_id, warehouse_id, created_at);

CREATE TABLE opname_lines (
  document_id BIGINT NOT NULL REFERENCES documents,
  batch_id BIGINT NOT NULL REFERENCES batches,
  system_qty NUMERIC(18,4),
  counted_qty NUMERIC(18,4) CHECK (counted_qty >= 0),
  counted_at TIMESTAMPTZ,
  PRIMARY KEY (document_id, batch_id)
);

CREATE TABLE idempotency_keys (
  user_id BIGINT NOT NULL REFERENCES users,
  endpoint TEXT NOT NULL,
  key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('in_progress','completed')),
  http_status INT,
  response JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, endpoint, key)
);

CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_id BIGINT NOT NULL REFERENCES users,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id BIGINT NOT NULL,
  before JSONB,
  after JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
