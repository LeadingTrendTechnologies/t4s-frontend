/// <reference types="vite/client" />
declare module '*.css';

declare module 'highlight.js/lib/core' {
  import type { HLJSApi } from 'highlight.js';

  const hljs: HLJSApi;
  export default hljs;
}

interface ImportMetaEnv {
  readonly VITE_HOST_API_KEY?: string;
  readonly VITE_AWS_API?: string;
  readonly VITE_AWS_API_KEY?: string;
  readonly VITE_AWS_APPSYNC_GRAPHQL_URL?: string;
  readonly VITE_AWS_COGNITO_USER_POOL_ID?: string;
  readonly VITE_AWS_COGNITO_CLIENT_ID?: string;
  readonly VITE_GOOGLE_MAPS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
