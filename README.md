# Farmer Data Translation Service

## Introduction

**Farmer Data Translation Service** is a **Node.js (Express)** API with a **React (Vite)** client. You **upload a CSV** of farmer rows in English; the server **translates** name and location fields into several Indian languages using the **Google Cloud Translation API**, **stores** everything in **MongoDB**, and exposes **REST endpoints** to **list** farmers as full multilingual records or as a **single locale** via `?lang=`.

**Supported languages:** English (`en`), Hindi (`hi`), Marathi (`mr`), Telugu (`te`), Punjabi (`pa`).

## Features

- **CSV upload** — `POST /api/farmers/upload` accepts multipart `.csv` files (field name `file`), with header validation, row-level error reporting, and a **5 MB** size limit.
- **Google Cloud Translation API** — English source text for name, state, district, and village is translated into `hi`, `mr`, `te`, and `pa` and stored as structured i18n maps.
- **MongoDB persistence** — Mongoose models; **upsert by `phone_number`** so re-uploads refresh translations for the same farmer.
- **REST API for farmers** — `GET /api/farmers` returns all records with full per-field language maps, or use **`?lang=`** to get a single-locale, flat JSON shape for apps that only need one language at a time.

- **Health endpoint** — `GET /health` reports MongoDB connectivity (including **503** when the database is unreachable).
- **Web client** — Vite + React app to upload CSV and browse farmers (proxies to the API in development).
- **API documentation** — [OpenAPI 3](./openapi.yaml) spec for integration and codegen.
- **Automated tests** — Jest + supertest against the Express app with mocked database and translation services.

---

## How data is stored in MongoDB

The API uses **Mongoose** with a **`Farmer`** model. Documents live in the **`farmers`** collection (Mongoose’s default plural).

**One document per farmer.** The natural key is **`phoneNumber`**: it is **required**, **unique**, and **indexed**. New CSV rows with the same phone number **update** the existing document (`findOneAndUpdate` with `upsert: true`), including refreshed translations.

**Translatable fields** (`farmerName`, `stateName`, `districtName`, `villageName`) are stored as **maps** of **language code → string**. Only codes in **`en`**, **`hi`**, **`mr`**, **`te`**, **`pa`** are allowed (enforced in the schema). After a successful upload, each of these fields typically holds entries for English plus the translated languages.

**Other fields:**

| Field | Role |
|--------|------|
| `schemaVersion` | Number, default **1** (for future migrations). |
| `createdAt` / `updatedAt` | Set automatically by Mongoose **`timestamps`**. |

MongoDB stores each farmer document with its own **`_id`** (`ObjectId`). The REST API exposes that as string field **`id`** when returning JSON.

**Example document shape** (illustrative JSON; in the database `_id` is a MongoDB `ObjectId`, and dates are BSON dates):

```json
{
  "_id": "674a1b2c3d4e5f6789abcdef",
  "phoneNumber": "919876543210",
  "farmerName": { "en": "Ramesh Kumar", "hi": "…", "mr": "…", "te": "…", "pa": "…" },
  "stateName": { "en": "Maharashtra", "hi": "…", "mr": "…", "te": "…", "pa": "…" },
  "districtName": { "en": "Pune", "hi": "…", "mr": "…", "te": "…", "pa": "…" },
  "villageName": { "en": "Sample Village", "hi": "…", "mr": "…", "te": "…", "pa": "…" },
  "schemaVersion": 1,
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-01-15T10:00:00.000Z"
}
```

**Reads:** `GET /api/farmers` loads documents sorted by **`updatedAt`** descending (most recently changed first).

---

## Assumptions (while building the web app)

These are the working assumptions baked into the product behavior—not exhaustive requirements for every possible deployment, but what the code expects today.

○ **Runtime:** Node.js **20+** (see `package.json` `engines`), **ES modules** end-to-end.

○ **Database:** **MongoDB** is the system of record; **Mongoose** for models and validation. You supply a working **`MONGODB_URI`**.

○ **Translation service:** **Google Cloud Translation API v2** over **HTTPS** (`fetch`), with an **API key** in `GOOGLE_TRANSLATE_API_KEY`. No official Node SDK is required in this repo.

○ **Source language:** CSV text for name and location fields is treated as **English** (`en`). Non-English source content is not modeled; other locales are **machine-translated** from that English.

○ **Identity:** **`phone_number`** is the **only** business key. Same number on a later upload **replaces** translations for that farmer (upsert). Duplicate phones in **one** CSV are processed **in row order**; the last successful row for that phone wins.

○ **CSV format:** Header names are **normalized** (lowercase, spaces → `_`). If the file has data rows, the header row must include **`phone_number`**, **`farmer_name`**, **`state_name`**, **`district_name`**, **`village_name`**. Empty optional text cells are allowed; **empty `phone_number`** rows are skipped and counted as **failed**.

○ **Locales:** Exactly the set **`en`**, **`hi`**, **`mr`**, **`te`**, **`pa`** for persistence, query validation, and schema checks—no arbitrary locales or runtime plugin languages.

○ **Reads:** **`GET /api/farmers`** returns **all** farmers in one response (**no pagination**). Fine for demos and modest lists; not tuned for millions of rows.

○ **Localized API shape:** For `?lang=`, missing strings for a locale **fall back to English** in the JSON (`pickI18n` in domain), then to empty string if needed.

○ **Security model:** Optional **`API_KEY`** protects **`/api/*`** only; **`/`** and **`/health`** stay public. There are **no per-user or per-farmer** access rules—any caller with the key can upload and read all data.

○ **Client scope:** The **React** app is a **thin** UI for upload + list; all business rules live in the API.

○ **Tests:** Default suite uses **mocked** repositories and translation port—**no** live Google calls or MongoDB unless you change tests.

○ **Deployment:** **`npm run build`** compiles the API to **`dist/`**; the client builds to **`client/dist/`**. You still run **Node** for the API and host static files (or a reverse proxy) for the UI.

---

## Design decisions, architecture, and clean-code practices

### Layering and dependencies

The backend is split so that **framework code does not leak into the core model**:

| Layer | Role |
|--------|------|
| **`domain/`** | Types (`FarmerRecord`, i18n maps), **pure functions** (e.g. `localize-farmer`, `languages`), **no** Express or Mongoose imports. |
| **`application/`** | **Use cases** and **ports** (interfaces): `UploadFarmersCsvUseCase`, `FarmerRepository`, `TranslationPort`. Orchestrates workflow; stays persistence-agnostic. |
| **`infrastructure/`** | **Adapters**: Mongoose repository, Google HTTP translation service—**implements** the ports. |
| **`presentation/`** | **Express** app, routes, middleware (API key, CORS, errors). Parses HTTP only; delegates to use cases / services. |
| **`composition/`** | **Composition root** (`createAppServices`): wires concrete implementations so routes stay testable. |

This is a small **hexagonal / ports-and-adapters** layout: swap MongoDB or Google for fakes in tests without changing route handlers.

### Testability and composition

- **`createApp(services)`** builds the Express app from an **`AppServices`** object, so tests pass **in-memory mocks** instead of real DB/API.
- **`index.ts`** only handles **bootstrap** (env, Mongo connect, listen)—minimal logic.

### Error handling and HTTP boundaries

- **`CsvParseError`** maps to **400** with a clear JSON body; unexpected errors go to a central **error middleware** (**500**, Multer limits → **400**).
- **`GET /health`** separates **liveness** from **data path** and returns **503** when MongoDB is down.

### Validation and invariants

- **Multer**: **memory storage**, **5 MB** cap, **`.csv`**-only `fileFilter`—reject bad uploads early.
- **Mongoose**: **unique** `phoneNumber`, **validators** on i18n maps so only supported language keys are stored.
- **Query `lang`**: Validated against the same supported set before localization.

### API contract and docs

- Human-oriented **`openapi.yaml`** describes endpoints and schemas for integrators.
- **`GET /`** returns a small JSON “map” of the service for quick discovery.

### Frontend

- **Vite + React** with **proxy** to the API in dev—avoids CORS friction for local UI work while keeping the API the single source of truth.

### Practices summary

- **Single responsibility:** routes thin; CSV parsing + translation orchestration live in **one use case**.
- **Explicit types** in TypeScript for domain and ports.
- **Dependency injection** via constructor / factory (`createAppServices`) instead of global singletons inside domain logic.
- **Pure domain helpers** where possible (localization from a `FarmerRecord` is a pure transform).

---

## Set up from scratch

### Prerequisites

- **Node.js 20+** and **npm**
- **MongoDB** running and reachable, or a cloud URI
- A **Google Cloud Translation API key** (enable the Translation API for your GCP project)

### 1. Clone the repository

```bash
git clone <repository-url>
cd farmer-data-translate
```

If you use a **Git** flow in this repo, a common pattern is **`feature/*` → `development` → `main`** (features integrate on `development`, then `development` merges to `main` for releases).

### 2. Install dependencies

**API (repository root):**

```bash
npm install
```

**Web client:**

```bash
npm install --prefix client
```

### 3. Environment variables

**Server** — copy the example file and edit:

```bash
cp .env.example .env
```

Set at minimum:

| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` | MongoDB connection string |
| `GOOGLE_TRANSLATE_API_KEY` | Google Translation API key |

Optional:

| Variable | Purpose |
|----------|---------|
| `PORT` | API port (default **3000**) |
| `API_KEY` | If set, required on all `/api/*` as header `x-api-key` |

**Client** (only if `API_KEY` is set on the server):

```bash
cp client/.env.example client/.env
```

Set `VITE_API_KEY` to the **same** value as `API_KEY` so the dev UI can call `/api`.

### 4. Start MongoDB

Ensure the instance in `MONGODB_URI` is running (e.g. local `mongod`, Docker, or Atlas network access).

### 5. Run the application

**API only:**

```bash
npm run dev
```

**Client only** (API should be on port 3000, or adjust Vite proxy):

```bash
npm run dev --prefix client
```

**API + client together:**

```bash
npm run dev:all
```

Open **`http://localhost:5173`** for the web UI.

### 6. Build for production (optional)

```bash
npm run build
npm run build --prefix client
```

Start the compiled API with `npm start` (serves `dist/index.js`). Serve `client/dist/` with any static file server or your platform’s frontend hosting.

### 7. Tests

```bash
npm test
npm run test:watch      # optional
npm run test:coverage   # optional
```

Jest, ts-jest (ESM), and supertest against `createApp` with mocks (no live MongoDB or Google in the default suite).

---

## API authentication

When `API_KEY` is set in `.env`, send header `x-api-key` with that value on all `/api/*` requests. `/` and `/health` stay unauthenticated.

```bash
curl -H "x-api-key: YOUR_KEY" "http://localhost:3000/api/farmers?lang=en"
```

If `API_KEY` is empty, `/api` does not require a key.

---

## API documentation

Machine-readable spec: **[openapi.yaml](./openapi.yaml)** (OpenAPI 3.0).

View or try requests in [Swagger Editor](https://editor.swagger.io/) (File → Import URL, or paste the YAML), or any OpenAPI-compatible client generator.

| Method | Path | Summary |
|--------|------|---------|
| GET | `/` | Service metadata and route hints |
| GET | `/health` | Liveness; `503` if MongoDB is down |
| GET | `/api/farmers` | List farmers; optional `?lang=` (`en`, `hi`, `mr`, `te`, `pa`) for flat strings |
| POST | `/api/farmers/upload` | Multipart CSV (`file`), max 5 MB, `.csv` only |

When `API_KEY` is set, send `x-api-key` on all `/api/*` calls (see above).
