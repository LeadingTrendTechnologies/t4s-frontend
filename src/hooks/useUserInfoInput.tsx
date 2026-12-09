import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Shopper } from 'src/@types/shopping';
import * as Yup from 'yup';

export interface ShopperInfoProps extends Omit<Shopper, 'classLoad'> {
  classLoad: string;
}

const baseDefaultValues: ShopperInfoProps = {
  _id: '',
  firstName: '',
  lastName: '',
  email: '',
  school: '',
  grade: '',
  classLoad: '',
  shopperId: '',
};

export const useUserInfoInput = () => {
  const { t } = useTranslation(['common']);

  const ShopperInfoSchema = Yup.object().shape({
    firstName: Yup.string().trim().required(t('common:validation.firstName')),
    lastName: Yup.string().trim().required(t('common:validation.lastName')),
    email: Yup.string().email().required(t('common:validation.email')),
    grade: Yup.string().required(t('common:validation.grade')),
    school: Yup.string().trim().required(t('common:validation.school')),
    classLoad: Yup.string().required(t('common:validation.classLoad')),
  });

  const methods = useForm<ShopperInfoProps>({
    resolver: yupResolver(ShopperInfoSchema) as any,
    defaultValues: baseDefaultValues,
  });

  return { methods };
};
