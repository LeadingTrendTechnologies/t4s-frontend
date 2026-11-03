import * as Yup from 'yup';

// Characters Cognito counts toward "at least 1 special character".
const SPECIAL_CHARACTER = /[\^$*.[\]{}()?"!@#%&/\\,><':;|_~`+=-]/;

export const passwordRules = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (value: string) => value.length >= 8,
  },
  {
    id: 'number',
    label: 'Contains at least 1 number',
    test: (value: string) => /\d/.test(value),
  },
  {
    id: 'special',
    label: 'Contains at least 1 special character',
    test: (value: string) => SPECIAL_CHARACTER.test(value),
  },
  {
    id: 'uppercase',
    label: 'Contains at least 1 uppercase letter',
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    id: 'lowercase',
    label: 'Contains at least 1 lowercase letter',
    test: (value: string) => /[a-z]/.test(value),
  },
] as const;

export const meetsPasswordPolicy = (value: string) =>
  passwordRules.every((rule) => rule.test(value));

export const passwordPolicySchema = (requiredMessage: string) =>
  Yup.string()
    .required(requiredMessage)
    .test('password-policy', 'Password does not meet the requirements', (value) => {
      if (!value) return true;
      return meetsPasswordPolicy(value);
    });
