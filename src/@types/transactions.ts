import { BinItem } from './item';
import { Shopper } from './shopping';

export interface Transaction {
  _id: string;
  fullName: string;
  email: string;
  grade: string;
  school: string;
  classLoad?: number;
  totalCount: number;
  shopperId: string;
  items?: TransactionItem[];
  createdAt: string;
  shopperDetails?: Shopper;
}

export interface TransactionDisplay extends Omit<Transaction, 'createdAt'> {
  time: string;
}

export interface TransactionItem extends Omit<BinItem, 'bin' | 'description'> {
  itemId: string;
  _id: string;
}

export interface TransactionBody {
  fullName: string;
  email: string;
  grade: string;
  school: string;
  classLoad: number;
  shopperId: string;
  items: BinItem[];
}
