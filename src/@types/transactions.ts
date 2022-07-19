import { BinItem } from './item';

export interface Transaction {
  _id: string;
  name: string;
  email: string;
  grade: string;
  school: string;
  classLoad: number;
  totalCount: number;
  userId: string;
  items: BinItem[];
  createdAt: string;
}
