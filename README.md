# Farmer Data Translation Service

CSV upload, Google Cloud Translation, MongoDB storage, and REST APIs to read farmer rows (full i18n maps or a single locale via `?lang=`).

**Languages:** English (`en`), Hindi (`hi`), Marathi (`mr`), Telugu (`te`), Punjabi (`pa`).

---

## Run locally

1. Copy `.env.example` to `.env` and set `MONGODB_URI`, `GOOGLE_TRANSLATE_API_KEY`, and optionally `API_KEY`.
2. API: `npm run dev` (default port **3000**).
3. Web UI: `npm run dev:ui` (Vite **5173**, proxies `/api` and `/health` to the API).

Or: `npm run dev:all` — then open `http://localhost:5173`.

If the API enforces `API_KEY`, add `client/.env` from `client/.env.example` and set `VITE_API_KEY` to the same value for the dev UI.

---

## Tests

```bash
npm test
npm run test:watch
npm run test:coverage
```

Jest, ts-jest (ESM), and supertest against `createApp` with mocks (no live MongoDB or Google in the default suite).

---

## API authentication

When `API_KEY` is set in `.env`, send header `x-api-key` with that value on all `/api/*` requests. `/` and `/health` stay unauthenticated.

```bash
curl -H "x-api-key: YOUR_KEY" "http://localhost:3000/api/farmers?lang=en"
```

If `API_KEY` is empty, `/api` does not require a key.
