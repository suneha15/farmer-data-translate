import { useCallback, useEffect, useState } from "react";

const LANGS = ["en", "hi", "mr", "te", "pa"] as const;
type Lang = (typeof LANGS)[number];

type Health = {
  status: string;
  mongodb: string;
};

type FarmerRow = {
  id: string;
  phoneNumber: string;
  farmerName: string;
  stateName: string;
  districtName: string;
  villageName: string;
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
};

type UploadCsvResponse = {
  summary: {
    totalRows: number;
    processed: number;
    failed: number;
  };
  errors: Array<{
    row: number;
    phoneNumber?: string;
    message: string;
  }>;
};

function displayText(s: string): string {
  return s.trim() === "" ? "—" : s;
}

const API_KEY_HEADER = "x-api-key";

function apiKeyHeaders(): HeadersInit | undefined {
  const k = import.meta.env.VITE_API_KEY?.trim();
  if (!k) return undefined;
  return { [API_KEY_HEADER]: k };
}

export default function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [healthErr, setHealthErr] = useState<string | null>(null);
  const [farmers, setFarmers] = useState<FarmerRow[]>([]);
  const [farmersErr, setFarmersErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const [uploadResult, setUploadResult] = useState<UploadCsvResponse | null>(
    null,
  );
  const [lang, setLang] = useState<Lang>("en");
  const [fileInputKey, setFileInputKey] = useState(0);
  const [activeFileName, setActiveFileName] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setHealthErr(null);
    setFarmersErr(null);
    try {
      const hRes = await fetch("/health");
      const hJson = (await hRes.json()) as Health;
      setHealth(hJson);
    } catch {
      setHealth(null);
      setHealthErr("Cannot reach API.");
    }
    try {
      const q = new URLSearchParams({ lang });
      const fRes = await fetch(`/api/farmers?${q.toString()}`, {
        headers: apiKeyHeaders(),
      });
      if (!fRes.ok) throw new Error(`${fRes.status} ${fRes.statusText}`);
      const fJson = (await fRes.json()) as { data: FarmerRow[] };
      setFarmers(fJson.data ?? []);
    } catch (e) {
      setFarmers([]);
      setFarmersErr(e instanceof Error ? e.message : "Failed to load farmers");
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function onUploadFile(file: File) {
    setUploading(true);
    setUploadErr(null);
    setUploadResult(null);
    setActiveFileName(file.name);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/farmers/upload", {
        method: "POST",
        headers: apiKeyHeaders(),
        body,
      });
      const json = (await res.json()) as
        | UploadCsvResponse
        | { error?: string };
      if (!res.ok) {
        const msg =
          typeof json === "object" && json && "error" in json && json.error
            ? String(json.error)
            : `${res.status} ${res.statusText}`;
        throw new Error(msg);
      }
      setUploadResult(json as UploadCsvResponse);
      setFileInputKey((k) => k + 1);
      await refresh();
    } catch (e) {
      setUploadErr(e instanceof Error ? e.message : "Upload failed");
      setFileInputKey((k) => k + 1);
    } finally {
      setUploading(false);
    }
  }

  const fileLine =
    activeFileName == null
      ? { text: "No file chosen yet.", muted: true }
      : uploading
        ? { text: `Uploading "${activeFileName}"…`, muted: false }
        : uploadErr
          ? { text: `"${activeFileName}" — upload failed`, muted: false }
          : {
              text: `Last file: "${activeFileName}"`,
              muted: false,
            };

  return (
    <>
      <h1>Farmer data</h1>

      <div className="panel">
        <h2 className="panel-title">Upload CSV</h2>
        <p style={{ marginTop: 0, fontSize: "0.875rem", color: "#444" }}>
          Required columns:{" "}
          <span className="mono">
            phone_number, farmer_name, state_name, district_name, village_name
          </span>
        </p>
        <div className="file-row">
          <input
            key={fileInputKey}
            type="file"
            accept=".csv,text/csv"
            disabled={uploading}
            aria-label="Choose CSV file"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onUploadFile(f);
            }}
          />
        </div>
        <p
          className={`file-name ${fileLine.muted ? "muted" : ""}`}
          aria-live="polite"
        >
          {fileLine.text}
        </p>
        {uploadErr && <p className="err">{uploadErr}</p>}
        {uploadResult && (
          <p style={{ fontSize: "0.875rem", marginBottom: 0 }}>
            Rows: {uploadResult.summary.totalRows} · processed:{" "}
            {uploadResult.summary.processed} · failed:{" "}
            {uploadResult.summary.failed}
          </p>
        )}
        {uploadResult && uploadResult.errors.length > 0 && (
          <ul
            style={{
              margin: "0.75rem 0 0",
              paddingLeft: "1.25rem",
              fontSize: "0.8rem",
              maxHeight: "10rem",
              overflow: "auto",
            }}
          >
            {uploadResult.errors.map((err, i) => (
              <li key={`${err.row}-${i}`} className="mono">
                row {err.row}
                {err.phoneNumber != null ? ` (${err.phoneNumber})` : ""}:{" "}
                {err.message}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="panel">
        <h2 className="panel-title">Farmers</h2>
        <div className="toolbar">
          <label htmlFor="lang">Language</label>
          <select
            id="lang"
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
          >
            {LANGS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <button type="button" disabled={loading} onClick={() => void refresh()}>
            {loading ? "Loading…" : "Refresh"}
          </button>
        </div>

        {farmersErr && <p className="err">{farmersErr}</p>}

        {farmers.length === 0 && !farmersErr && !loading && (
          <p className="empty">No farmers yet. Upload a CSV above.</p>
        )}

        {farmers.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Phone</th>
                <th>Name</th>
                <th>State</th>
                <th>District</th>
                <th>Village</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {farmers.map((f) => (
                <tr key={f.id}>
                  <td className="mono">{f.phoneNumber}</td>
                  <td>{displayText(f.farmerName)}</td>
                  <td>{displayText(f.stateName)}</td>
                  <td>{displayText(f.districtName)}</td>
                  <td>{displayText(f.villageName)}</td>
                  <td className="mono">
                    {new Date(f.updatedAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <details className="dev-meta">
        <summary>Connection and backend</summary>
        <ul>
          <li>
            <span className="mono">Vite</span> proxies{" "}
            <span className="mono">/api</span> and <span className="mono">/health</span>{" "}
            to the API on <span className="mono">localhost:3000</span>.
          </li>
          <li>
            <span className="mono">GET /api/farmers?lang=…</span> returns one
            string per field for that locale (English fallback).
          </li>
          <li>
            Upload endpoint:{" "}
            <span className="mono">POST /api/farmers/upload</span> (form field{" "}
            <span className="mono">file</span>).
          </li>
          <li>
            If the API has <span className="mono">API_KEY</span> set, add{" "}
            <span className="mono">VITE_API_KEY</span> in{" "}
            <span className="mono">client/.env</span> (see{" "}
            <span className="mono">client/.env.example</span>).
          </li>
          <li>
            {healthErr && <span className="status-bad">{healthErr}</span>}
            {health && !healthErr && (
              <>
                API status:{" "}
                <span
                  className={health.status === "ok" ? "status-ok" : "status-bad"}
                >
                  {health.status}
                </span>
                {" · "}
                MongoDB:{" "}
                <span
                  className={
                    health.mongodb === "connected" ? "status-ok" : "status-bad"
                  }
                >
                  {health.mongodb}
                </span>
              </>
            )}
            {!health && !healthErr && (
              <span style={{ color: "#888" }}>Health not loaded yet.</span>
            )}
          </li>
        </ul>
      </details>
    </>
  );
}
