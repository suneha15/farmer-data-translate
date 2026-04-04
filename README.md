# 🌾 Farmer Data Translation Service

A backend system to upload farmer data via CSV, translate it into multiple Indian languages, and serve localized data through APIs.

---

## 📌 Problem Statement

Farmers across India use applications in different regional languages. To personalize their experience, farmer details (name, metadata, etc.) need to be translated and displayed in multiple languages.

This project provides a system to:

- Upload farmer data via CSV
- Translate data using Google Translate API
- Store multilingual data
- Retrieve farmer data in a selected language

---

## 🌍 Supported Languages

- English (`en`)
- Hindi (`hi`)
- Marathi (`mr`)
- Telugu (`te`)
- Punjabi (`pa`)

---

## 🚀 Features

- 📂 Upload CSV file containing farmer data
- 🌐 Translate farmer details into multiple languages
- 🗄️ Store translated data in database
- 🔍 Fetch farmer data in desired language
- ⚡ Scalable backend design

---

## Dev UI (React)

Bare-bones dashboard: backend **health**, **GET /api/farmers** (empty until CSV upload exists), language selector for table columns.

1. Configure `.env` (`MONGODB_URI`, etc.).
2. **Terminal A — API:** `npm run dev` (port **3000**).
3. **Terminal B — UI:** `npm run dev:ui` (Vite port **5173**, proxies `/api` and `/health` to 3000).

Or one command: `npm run dev:all`

Open **http://localhost:5173**

---

## API authentication (optional)

When **`API_KEY`** is set in the root **`.env`**, all routes under **`/api`** require a matching header:

| Header       | Value        |
| ------------ | ------------ |
| `x-api-key`  | Same as `API_KEY` |

**`GET /`** and **`GET /health`** stay open (no key). Wrong or missing key → **401** with JSON `{ "error": "...", "code": "API_KEY_REQUIRED" }`.

If **`API_KEY`** is empty or unset, **`/api`** works without a key (easier local setup).

**Dev UI:** copy **`client/.env.example`** to **`client/.env`** and set **`VITE_API_KEY`** to the same value as **`API_KEY`** so the browser can call the API through the Vite proxy. This is only for development; a real public website would not embed a secret in the client.

**Example (curl):**

```bash
curl -H "x-api-key: YOUR_KEY" "http://localhost:3000/api/farmers?lang=en"
```

---

