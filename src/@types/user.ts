import { Shopper } from './shopping';
import { Transaction } from './transactions';

export type User = {
  _id: string;
  userId: string;
  firstName: string;
  lastName: string;
  grade: string;
  classLoad: number | undefined;
  school: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  __v: string;
};

export type UserWithTransactions = {
  user: User;
  transactions: Transaction[];
};

export type ShopperRequestBody = Omit<Shopper, '_id' | 'shopperId' | 'createdAt' | 'updatedAt' | '__v'>;
