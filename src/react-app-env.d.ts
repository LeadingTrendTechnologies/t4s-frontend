/// <reference types="vite/client" />
declare module '*.css';
declare module 'deck.gl';

interface ImportMetaEnv {
  readonly VITE_HOST_API_KEY?: string;
  readonly VITE_AWS_API?: string;
  readonly VITE_AWS_API_KEY?: string;
  readonly VITE_AWS_COGNITO_USER_POOL_ID?: string;
  readonly VITE_AWS_COGNITO_CLIENT_ID?: string;
  readonly VITE_GOOGLE_MAPS?: string;
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_DATABASE_URL?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  readonly VITE_FIREBASE_APPID?: string;
  readonly VITE_FIREBASE_MEASUREMENT_ID?: string;
  readonly VITE_AUTH0_CLIENT_ID?: string;
  readonly VITE_AUTH0_DOMAIN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
