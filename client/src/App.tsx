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
  farmerName: Record<string, string>;
  stateName: Record<string, string>;
  districtName: Record<string, string>;
  villageName: Record<string, string>;
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
};

function pick(m: Record<string, string> | undefined, lang: Lang): string {
  if (!m) return "—";
  return m[lang] ?? m.en ?? "—";
}

export default function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [healthErr, setHealthErr] = useState<string | null>(null);
  const [farmers, setFarmers] = useState<FarmerRow[]>([]);
  const [farmersErr, setFarmersErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<Lang>("en");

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
      setHealthErr("Cannot reach API. Is the backend running on port 3000?");
    }
    try {
      const fRes = await fetch("/api/farmers");
      if (!fRes.ok) throw new Error(`${fRes.status} ${fRes.statusText}`);
      const fJson = (await fRes.json()) as { data: FarmerRow[] };
      setFarmers(fJson.data ?? []);
    } catch (e) {
      setFarmers([]);
      setFarmersErr(e instanceof Error ? e.message : "Failed to load farmers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <>
      <h1>Farmer data (dev UI)</h1>
      <p className="mono" style={{ marginTop: 0 }}>
        Proxy: Vite → API :3000 · CSV upload comes in a later step
      </p>

      <div className="panel">
        <h2 style={{ fontSize: "1rem", marginTop: 0 }}>Backend health</h2>
        {healthErr && <p className="err">{healthErr}</p>}
        {health && (
          <p>
            <span className={health.status === "ok" ? "status-ok" : "status-bad"}>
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
          </p>
        )}
      </div>

      <div className="panel">
        <div className="toolbar">
          <label htmlFor="lang">Display language</label>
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
          <p className="empty">
            No farmers yet. After CSV upload is implemented, rows will appear here.
          </p>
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
                  <td>{pick(f.farmerName, lang)}</td>
                  <td>{pick(f.stateName, lang)}</td>
                  <td>{pick(f.districtName, lang)}</td>
                  <td>{pick(f.villageName, lang)}</td>
                  <td className="mono">
                    {new Date(f.updatedAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
