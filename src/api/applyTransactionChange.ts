import { Transaction } from 'src/@types/transactions';

export type TransactionChangeType = 'CREATED' | 'UPDATED' | 'DELETED';

export interface TransactionChange {
  type: TransactionChangeType;
  transactionId: string;
  transaction?: Transaction;
}

const CHANGE_TYPES = new Set<TransactionChangeType>(['CREATED', 'UPDATED', 'DELETED']);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object';

const textField = (record: Record<string, unknown>, key: string): string | null => {
  const value = record[key];
  return typeof value === 'string' ? value : null;
};

const toListTransaction = (value: unknown): Transaction | null => {
  if (!isRecord(value)) {
    return null;
  }

  const id = textField(value, '_id');
  const fullName = textField(value, 'fullName');
  const email = textField(value, 'email');
  const grade = textField(value, 'grade');
  const school = textField(value, 'school');
  const shopperId = textField(value, 'shopperId');
  const createdAt = textField(value, 'createdAt');
  if (!id || !fullName || !email || !grade || !school || !shopperId || !createdAt) {
    return null;
  }
  if (typeof value.totalCount !== 'number') {
    return null;
  }

  const transaction: Transaction = {
    _id: id,
    fullName,
    email,
    grade,
    school,
    totalCount: value.totalCount,
    shopperId,
    createdAt,
  };
  if (typeof value.classLoad === 'number') {
    transaction.classLoad = value.classLoad;
  }
  return transaction;
};

export const readTransactionChange = (payload: unknown): TransactionChange | null => {
  if (!isRecord(payload) || !isRecord(payload.data)) {
    return null;
  }

  const change = payload.data.onTransactionChange;
  if (!isRecord(change) || typeof change.type !== 'string' || typeof change.transactionId !== 'string') {
    return null;
  }
  if (!change.transactionId || !CHANGE_TYPES.has(change.type as TransactionChangeType)) {
    return null;
  }

  const type = change.type as TransactionChangeType;
  if (type === 'DELETED') {
    return { type, transactionId: change.transactionId };
  }

  const transaction = toListTransaction(change.transaction);
  if (!transaction) {
    return null;
  }

  return { type, transactionId: change.transactionId, transaction };
};

export const applyTransactionChange = (
  current: Transaction[] | undefined,
  change: TransactionChange
): Transaction[] => {
  const list = current ?? [];

  if (change.type === 'DELETED') {
    if (!change.transactionId || !list.some((row) => row._id === change.transactionId)) {
      return list;
    }
    return list.filter((row) => row._id !== change.transactionId);
  }

  if (!change.transaction?._id) {
    return list;
  }

  const index = list.findIndex((row) => row._id === change.transaction?._id);
  if (index < 0) {
    return [change.transaction, ...list];
  }

  const next = list.slice();
  next[index] = change.transaction;
  return next;
};
