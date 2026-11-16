import { Transaction } from 'src/@types/transactions';
import { applyTransactionChange, readTransactionChange } from './applyTransactionChange';

const row = (id: string, fullName = id): Transaction => ({
  _id: id,
  fullName,
  email: `${id}@school.test`,
  grade: '3',
  school: 'Lincoln',
  totalCount: 2,
  shopperId: 'shopper-1',
  createdAt: '2026-11-12T14:00:00.000Z',
});

describe('applyTransactionChange', () => {
  it('applyTransactionChange_created_insertsANewRow', () => {
    expect(
      applyTransactionChange([row('b')], {
        type: 'CREATED',
        transactionId: 'a',
        transaction: row('a', 'Ada'),
      })
    ).toEqual([row('a', 'Ada'), row('b')]);
  });

  it('applyTransactionChange_duplicateCreate_replacesTheRow', () => {
    const updated = row('a', 'Ada Lovelace');
    expect(
      applyTransactionChange([row('a', 'Ada'), row('b')], {
        type: 'CREATED',
        transactionId: 'a',
        transaction: updated,
      })
    ).toEqual([updated, row('b')]);
  });

  it('applyTransactionChange_updated_replacesTheMatchingRow', () => {
    const updated = { ...row('a'), totalCount: 9 };
    expect(
      applyTransactionChange([row('a'), row('b')], {
        type: 'UPDATED',
        transactionId: 'a',
        transaction: updated,
      })
    ).toEqual([updated, row('b')]);
  });

  it('applyTransactionChange_updatedMissingRow_insertsIt', () => {
    expect(
      applyTransactionChange([row('b')], {
        type: 'UPDATED',
        transactionId: 'a',
        transaction: row('a'),
      })
    ).toEqual([row('a'), row('b')]);
  });

  it('applyTransactionChange_deleted_removesTheRow', () => {
    expect(
      applyTransactionChange([row('a'), row('b')], {
        type: 'DELETED',
        transactionId: 'a',
      })
    ).toEqual([row('b')]);
  });

  it('applyTransactionChange_missingId_leavesTheList', () => {
    const current = [row('a')];

    expect(
      applyTransactionChange(current, { type: 'DELETED', transactionId: 'missing' })
    ).toBe(current);
    expect(
      applyTransactionChange(current, { type: 'UPDATED', transactionId: 'missing' })
    ).toBe(current);
    expect(
      applyTransactionChange(current, { type: 'CREATED', transactionId: 'missing' })
    ).toBe(current);
    expect(applyTransactionChange(undefined, { type: 'DELETED', transactionId: '' })).toEqual([]);
  });
});

describe('readTransactionChange', () => {
  it('readTransactionChange_deletedWithoutTransaction_returnsTheId', () => {
    expect(
      readTransactionChange({
        data: { onTransactionChange: { type: 'DELETED', transactionId: 'a', transaction: null } },
      })
    ).toEqual({ type: 'DELETED', transactionId: 'a' });
  });

  it('readTransactionChange_createdWithoutTransaction_returnsNull', () => {
    expect(
      readTransactionChange({
        data: { onTransactionChange: { type: 'CREATED', transactionId: 'a', transaction: null } },
      })
    ).toBeNull();
  });
});
