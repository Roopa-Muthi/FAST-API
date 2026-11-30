import { useEffect, useState } from "react";
import api from "../api/client";

const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

const empty = { name: "", sku: "", price: "", description: "" };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      const res = await api.get("/products"); // ADAPT: your list endpoint
      setProducts(res.data);
    } catch {
      setError("Couldn't load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      // ADAPT: match the payload your backend expects
      await api.post("/products", { ...form, price: Number(form.price) });
      setForm(empty);
      await load();
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Couldn't add product.");
    } finally {
      setSaving(false);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Products</h1>
        <p className="text-sm text-slate-500">Add new products and review the catalog.</p>
      </div>

      {/* Add form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="mb-4 font-semibold">Add product</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input className="input" placeholder="Name" value={form.name} onChange={set("name")} required />
          <input className="input" placeholder="SKU (e.g. WM-001)" value={form.sku} onChange={set("sku")} required />
          <input className="input" placeholder="Price" type="number" min="0" step="0.01" value={form.price} onChange={set("price")} required />
          <input className="input" placeholder="Description" value={form.description} onChange={set("description")} />
        </div>
        <div className="mt-4 flex items-center gap-4">
          <button className="btn-primary" disabled={saving}>
            {saving ? "Adding…" : "Add product"}
          </button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </form>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-400">{p.id}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.sku}</td>
                <td className="px-4 py-3">{inr(p.price)}</td>
                <td className="px-4 py-3 text-slate-500">{p.description}</td>
              </tr>
            ))}
            {loading && (
              <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-400">Loading…</td></tr>
            )}
            {!loading && products.length === 0 && (
              <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-400">No products yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}