import { useEffect, useState } from "react";
import api, { checkAvailability } from "../api/client";

const readQty = (d) => d?.quantity_available ?? d?.quantity ?? d?.available ?? null;

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [stock, setStock] = useState({}); // { [productId]: quantity | null }
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: "ok" | "error", text }

  const load = async () => {
    try {
      const res = await api.get("/products"); // ADAPT: same list endpoint as Products
      setProducts(res.data);

      // Fetch stock per product; a product with no inventory row just shows "—"
      const entries = await Promise.all(
        res.data.map(async (p) => {
          try {
            return [p.id, readQty(await checkAvailability(p.id))];
          } catch {
            return [p.id, null];
          }
        })
      );
      setStock(Object.fromEntries(entries));
    } catch {
      setMessage({ type: "error", text: "Couldn't load inventory." });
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
    setMessage(null);
    try {
      // ADAPT: your add-stock endpoint and payload field names
      await api.post("/inventory", {
        product_id: Number(productId),
        quantity_available: Number(quantity),
      });
      setMessage({ type: "ok", text: "Stock updated." });
      setProductId("");
      setQuantity("");
      await load();
    } catch (err) {
      const detail = err.response?.data?.detail;
      setMessage({ type: "error", text: typeof detail === "string" ? detail : "Couldn't update stock." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Inventory</h1>
        <p className="text-sm text-slate-500">Track stock levels and add new stock.</p>
      </div>

      {/* Add stock */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="mb-4 font-semibold">Add stock</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <select
            className="input"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            required
          >
            <option value="">Select a product…</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku})
              </option>
            ))}
          </select>
          <input
            className="input"
            type="number"
            min="1"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
          <button className="btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Add stock"}
          </button>
        </div>
        {message && (
          <p className={`mt-3 text-sm ${message.type === "ok" ? "text-green-600" : "text-red-600"}`}>
            {message.text}
          </p>
        )}
      </form>

      {/* Stock table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">In stock</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => {
              const qty = stock[p.id];
              const known = qty !== null && qty !== undefined;
              const badge = !known
                ? ["No data", "bg-slate-100 text-slate-600"]
                : qty <= 0
                ? ["Out of stock", "bg-red-100 text-red-700"]
                : qty <= 5
                ? ["Low stock", "bg-amber-100 text-amber-700"]
                : ["In stock", "bg-green-100 text-green-700"];
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.sku}</td>
                  <td className="px-4 py-3">{known ? qty : "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badge[1]}`}>
                      {badge[0]}
                    </span>
                  </td>
                </tr>
              );
            })}
            {loading && (
              <tr><td colSpan="4" className="px-4 py-8 text-center text-slate-400">Loading…</td></tr>
            )}
            {!loading && products.length === 0 && (
              <tr><td colSpan="4" className="px-4 py-8 text-center text-slate-400">No products yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}