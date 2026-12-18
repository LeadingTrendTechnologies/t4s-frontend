import type { CognitoAuth } from 'amazon-cognito-identity-js';
import { COGNITO_API } from '../config';

type CognitoModule = typeof import('amazon-cognito-identity-js');

let cognitoModulePromise: Promise<CognitoModule> | null = null;
let cognitoAuth: CognitoAuth | null = null;
let cognitoAuthPromise: Promise<CognitoAuth> | null = null;

export const hasCachedCognitoUser = () => {
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith('CognitoIdentityServiceProvider.') && key.endsWith('.LastAuthUser')) {
      return true;
    }
  }
  return false;
};

const loadCognito = () => {
  if (!cognitoModulePromise) {
    cognitoModulePromise = import('amazon-cognito-identity-js');
  }
  return cognitoModulePromise;
};

export const getCognitoAuth = () => {
  if (cognitoAuth) {
    return Promise.resolve(cognitoAuth);
  }
  if (!cognitoAuthPromise) {
    cognitoAuthPromise = loadCognito().then(({ CognitoAuth: Auth }) => {
      cognitoAuth = new Auth({
        userPoolId: COGNITO_API.userPoolId || '',
        clientId: COGNITO_API.clientId || '',
      });
      return cognitoAuth;
    });
  }
  return cognitoAuthPromise;
};
