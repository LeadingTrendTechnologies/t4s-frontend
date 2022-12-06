import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { Shopper } from 'src/@types/shopping';
import * as Yup from 'yup';

export interface ShopperInfoProps extends Omit<Shopper, 'classLoad'> {
  classLoad: string;
}

const ShopperInfoSchema = Yup.object().shape({
  firstName: Yup.string().trim().required('First name is required'),
  lastName: Yup.string().trim().required('Last name is required'),
  email: Yup.string().email().required('Email is required'),
  grade: Yup.string().required('Grade is required'),
  school: Yup.string().trim().required('School is required'),
  classLoad: Yup.string().required('Class load is required'),
});

const baseDefaultValues: ShopperInfoProps = {
  _id: '',
  firstName: '',
  lastName: '',
  email: '',
  school: '',
  grade: '',
  classLoad: '',
  userId: '',
};

export const useUserInfoInput = () => {
  const methods = useForm<ShopperInfoProps>({
    resolver: yupResolver(ShopperInfoSchema),
    defaultValues: baseDefaultValues,
  });

  // const onSaveUser = async (data: ShopperInfoProps) => {
  //   return await axios.post('/reservation', data);
  // };

  return { methods };
};
