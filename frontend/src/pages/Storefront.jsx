import { useEffect, useState } from "react";
import api from "../api/client";
import ProductCard from "../components/ProductCard";

export default function Storefront() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/products"); // ADAPT: use the same path your old Storefront used
        setProducts(res.data);
      } catch {
        setError("Couldn't load products. Is the API running?");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const visible = products.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Hero banner */}
      <section className="rounded-2xl bg-linear-to-r from-indigo-600 to-violet-600 px-8 py-10 text-white">
        <h1 className="text-3xl font-bold tracking-tight">Shop the latest gadgets</h1>
        <p className="mt-2 max-w-xl text-indigo-100">
          Real-time stock, fast checkout, and order updates as soon as payment clears.
        </p>
      </section>

      {/* Search + count */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold">
          All products <span className="text-slate-400">({visible.length})</span>
        </h2>
        <input
          className="input sm:max-w-xs"
          placeholder="Search products…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* States */}
      {loading && <p className="py-12 text-center text-slate-500">Loading products…</p>}
      {error && <p className="py-12 text-center text-red-600">{error}</p>}

      {/* Grid */}
      {!loading && !error && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {visible.length === 0 && (
            <p className="py-12 text-center text-slate-500">
              {query ? `No products match "${query}".` : "No products yet."}
            </p>
          )}
        </>
      )}
    </div>
  );
}