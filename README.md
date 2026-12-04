# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Connecting to the backend

Copy `.env.example` to `.env.local` and set `VITE_API_URL` to the backend API base URL.
The default is `http://localhost:5000/api`. Configure the backend's `CLIENT_URL` to
the frontend origin and set `MONGO_URI` in the backend `.env` file. Start each app
with `npm run dev` from its own directory. Plans, day passes, schedules, and gallery
items load from MongoDB when present; the frontend reports when it is showing bundled
content because the API data is unavailable or not yet populated.
