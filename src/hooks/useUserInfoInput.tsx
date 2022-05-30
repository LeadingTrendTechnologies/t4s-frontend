import { yupResolver } from '@hookform/resolvers/yup';
import axios from 'axios';
import React from 'react';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';

type ShopperInfoProps = {
  id: '';
  firstName: string;
  lastName: string;
  email: string;
  school: string;
  grade: string;
  classLoad: number | undefined;
};

const ShopperInfoSchema = Yup.object().shape({
  firstName: Yup.string().trim().required('First name is required'),
  lastName: Yup.string().trim().required('Last name is required'),
  email: Yup.string().email().required('Email is required'),
  grade: Yup.string().required('Grade is required'),
  school: Yup.string().trim().required('School is required'),
  classLoad: Yup.number().required('Class load is required'),
});

const defaultValues: ShopperInfoProps = {
  id: '',
  firstName: '',
  lastName: '',
  email: '',
  school: '',
  grade: '',
  classLoad: undefined,
};

export const useUserInfoInput = () => {
  const methods = useForm<ShopperInfoProps>({
    resolver: yupResolver(ShopperInfoSchema),
    defaultValues,
  });

  // const onSaveUser = async (data: ShopperInfoProps) => {
  //   return await axios.post('/reservation', data);
  // };

  return { methods };
};
