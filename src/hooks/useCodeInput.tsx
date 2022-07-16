import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';

export type FormValuesProps = {
  code1: string;
  code2: string;
  code3: string;
  code4: string;
};

const VerifyCodeSchema = Yup.object().shape({
  code1: Yup.string().required('Code is required'),
  code2: Yup.string().required('Code is required'),
  code3: Yup.string().required('Code is required'),
  code4: Yup.string().required('Code is required'),
});

const defaultValues = {
  code1: '',
  code2: '',
  code3: '',
  code4: '',
};

export const useCodeInput = () => {
  const methods = useForm({
    mode: 'onBlur',
    resolver: yupResolver(VerifyCodeSchema),
    defaultValues,
  });

  return methods;
};
