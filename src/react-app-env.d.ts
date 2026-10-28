/// <reference types="vite/client" />
declare module '*.css';

interface ImportMetaEnv {
  readonly VITE_HOST_API_KEY?: string;
  readonly VITE_AWS_API?: string;
  readonly VITE_AWS_API_KEY?: string;
  readonly VITE_AWS_COGNITO_USER_POOL_ID?: string;
  readonly VITE_AWS_COGNITO_CLIENT_ID?: string;
  readonly VITE_GOOGLE_MAPS?: string;
  readonly VITE_AUTH0_CLIENT_ID?: string;
  readonly VITE_AUTH0_DOMAIN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
