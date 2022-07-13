import axiosInstance from 'src/utils/axios';
import { BinItem } from 'src/@types/item';
import { CheckoutUserBody } from 'src/@types/user';

export interface CheckoutBody {
  user: CheckoutUserBody;
  items: BinItem[];
}

export interface Transaction {
  name: string;
  email: string;
  grade: string;
  school: string;
  classLoad: number;
  totalCount: number;
  userId: string;
  items: BinItem[];
}

export const checkout = async (checkoutBody: CheckoutBody) => {
  const response: any = await axiosInstance.post('/shopping/checkout', checkoutBody);
  return response.data;
};

export const getItemsInCart = (bin: string) => {
  return axiosInstance.get(`/shopping/bin/${bin}`);
};
