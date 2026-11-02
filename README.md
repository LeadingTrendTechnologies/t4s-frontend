This project is built with [Vite](https://vite.dev/).

## 1.Install

```
npm i
```

`.npmrc` sets `legacy-peer-deps=true`, so no extra flags are needed.

## 2.Configure

Create a `.env` file in the project root. Only variables prefixed with `VITE_` are exposed to the app (read through `import.meta.env` in `src/config.ts`):

```
VITE_HOST_API_KEY=
VITE_AWS_API=
VITE_AWS_API_KEY=
VITE_AWS_COGNITO_USER_POOL_ID=
VITE_AWS_COGNITO_CLIENT_ID=
VITE_GOOGLE_MAPS=
```

## 3.Start

```sh
npm start
```

Runs the dev server at [http://localhost:3000](http://localhost:3000).

## 4.Build

```sh
npm run build
```

Type-checks the project with `tsc`, then builds the app for production to the `build` folder.

```sh
npm run preview
```

Serves the production build locally.

## User Guide

See the [Vite documentation](https://vite.dev/guide/).
# t4s-frontend-react
