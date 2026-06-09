# EchoWrite Demo

Static portfolio demo of the EchoWrite frontend.

This repository is intended to be public. It contains only the browser app, static assets, and mock demo data. It does not include the private backend, database schema, model orchestration, provider keys, or production deployment config.

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The app is always built as a mock-data portfolio demo. No backend is required.

## GitHub Pages

The included GitHub Actions workflow publishes `dist/` to GitHub Pages. In the public repo settings, set Pages source to **GitHub Actions**.

Optional: add an Actions repository variable named `VITE_LIVE_APP_URL` to show an "Open live app" link in the demo banner.
