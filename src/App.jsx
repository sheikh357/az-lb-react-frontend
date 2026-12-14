import { useEffect, useState } from "react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3000").replace(/\/$/, "");

export default function App() {
  const [health, setHealth] = useState(null);
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setError("");
    try {
      const [hRes, iRes] = await Promise.all([
        fetch(`${API_BASE}/health`),
        fetch(`${API_BASE}/api/items`),
      ]);
      const hData = await hRes.json();
      const iData = await iRes.json();
      setHealth(hData);
      if (Array.isArray(iData)) setItems(iData);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAddItem(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTitle("");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 640, margin: "2rem auto", fontFamily: "system-ui, sans-serif", padding: "0 1rem" }}>
      <h1>React + Azure Static Web + Load Balancer</h1>
      <p>
        Backend API: <code>{API_BASE}</code>
      </p>

      {error && <p style={{ color: "crimson" }}>Error: {error}</p>}

      <section style={{ marginBottom: "1.5rem" }}>
        <h2>Backend & PostgreSQL Status</h2>
        <pre style={{ background: "#f4f4f5", padding: "0.75rem", borderRadius: 6 }}>
          {health ? JSON.stringify(health, null, 2) : "Checking..."}
        </pre>
      </section>

      <section>
        <h2>Items (Stored in PostgreSQL)</h2>
        <form onSubmit={handleAddItem} style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
          <input
            type="text"
            placeholder="Add an item..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ flex: 1, padding: "0.5rem" }}
          />
          <button type="submit" disabled={loading} style={{ padding: "0.5rem 1rem" }}>
            {loading ? "Saving..." : "Add"}
          </button>
        </form>

        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <strong>#{item.id}</strong> — {item.title}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
