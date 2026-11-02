import axiosInstance from 'src/utils/axios';
import { BinItem } from 'src/@types/item';
import { CheckoutShopperBody } from 'src/@types/shopping';

export interface CheckoutBody {
  shopper: CheckoutShopperBody;
  items: BinItem[];
}

export interface Transaction {
  name: string;
  email: string;
  grade: string;
  school: string;
  classLoad: number;
  totalCount: number;
  shopperId: string;
  items: BinItem[];
}

export const checkout = async (checkoutBody: CheckoutBody) => {
  const response = await axiosInstance.post('/shopping/checkout', checkoutBody);
  return response.data;
};
