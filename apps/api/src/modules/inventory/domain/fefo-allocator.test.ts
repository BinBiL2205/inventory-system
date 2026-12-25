import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { InsufficientStockError } from '../../../shared/errors/domain.error';
import { allocateFefo, type FefoCandidateBatch } from './fefo-allocator';
import { isBatchExpired, isBatchExpiringSoon } from './expiry-policy';

const TODAY = '2026-12-25';

function makeBatch(overrides: Partial<FefoCandidateBatch> = {}): FefoCandidateBatch {
  return {
    batchId: '1',
    warehouseId: '1',
    warehouseType: 'normal',
    expiryDate: '2027-03-01',
    createdAt: new Date('2026-01-01T00:00:00Z'),
    onHand: '10.0000',
    reserved: '0.0000',
    ...overrides,
  };
}

describe('expiry-policy', () => {
  it('menandai batch kedaluwarsa jika expiry_date < hari ini', () => {
    assert.equal(isBatchExpired('2026-12-24', TODAY), true);
    assert.equal(isBatchExpired('2026-12-25', TODAY), false);
    assert.equal(isBatchExpired('2026-12-26', TODAY), false);
  });

  it('menandai batch hampir kedaluwarsa dalam 30 hari', () => {
    assert.equal(isBatchExpiringSoon('2026-12-24', TODAY), false);
    assert.equal(isBatchExpiringSoon('2027-01-24', TODAY), true);
    assert.equal(isBatchExpiringSoon('2027-01-25', TODAY), false);
  });
});

describe('allocateFefo', () => {
  it('mengurutkan expiry terdekat lalu batch tertua dan split multi-batch', () => {
    const candidates: FefoCandidateBatch[] = [
      makeBatch({ batchId: '3', expiryDate: '2027-05-01', onHand: '10.0000' }),
      makeBatch({
        batchId: '2',
        expiryDate: '2027-02-01',
        createdAt: new Date('2026-02-01T00:00:00Z'),
        onHand: '5.0000',
      }),
      makeBatch({
        batchId: '1',
        expiryDate: '2027-02-01',
        createdAt: new Date('2026-01-01T00:00:00Z'),
        onHand: '4.0000',
        reserved: '1.0000', // tersedia 3.0000
      }),
    ];

    const result = allocateFefo(candidates, '6.0000', TODAY);
    assert.deepEqual(result, [
      { batchId: '1', warehouseId: '1', qty: '3.0000' },
      { batchId: '2', warehouseId: '1', qty: '3.0000' },
    ]);
  });

  it('mengabaikan gudang quarantine dan batch kedaluwarsa', () => {
    const candidates: FefoCandidateBatch[] = [
      makeBatch({ batchId: '10', warehouseType: 'quarantine', expiryDate: '2027-01-01', onHand: '50.0000' }),
      makeBatch({ batchId: '11', expiryDate: '2026-12-24', onHand: '50.0000' }),
      makeBatch({ batchId: '12', expiryDate: '2027-04-01', onHand: '5.0000' }),
    ];

    const result = allocateFefo(candidates, '4.0000', TODAY);
    assert.deepEqual(result, [{ batchId: '12', warehouseId: '1', qty: '4.0000' }]);
  });

  it('melempar InsufficientStockError bila stok tidak cukup', () => {
    const candidates: FefoCandidateBatch[] = [
      makeBatch({ batchId: '1', onHand: '5.0000', reserved: '2.0000' }),
    ];

    assert.throws(() => allocateFefo(candidates, '4.0000', TODAY), InsufficientStockError);
  });
});
