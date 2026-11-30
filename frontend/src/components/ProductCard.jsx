import { useState } from "react";
import { useCart } from "../context/CartContext";
import { checkAvailability } from "../api/client";

const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

export default function ProductCard({ product }) {
  const { addToCart } = useCart(); // ADAPT if your context uses a different name
  const [stock, setStock] = useState(null); // null = not checked yet
  const [checking, setChecking] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState(null);

  const handleCheck = async () => {
    setChecking(true);
    setError(null);
    try {
      const data = await checkAvailability(product.id);
      const qty = data.quantity_available ?? data.quantity ?? data.available ?? 0;
      setStock(qty);
    } catch {
      setError("Couldn't check stock");
    } finally {
      setChecking(false);
    }
  };

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const outOfStock = stock !== null && stock <= 0;
  const lowStock = stock !== null && stock > 0 && stock <= 5;

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex h-40 items-center justify-center bg-linear-to-br from-indigo-50 to-slate-100 text-5xl font-bold text-indigo-300">
        {product.name?.charAt(0)}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {product.sku}
        </p>
        <h3 className="mt-1 font-semibold text-slate-900">{product.name}</h3>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-lg font-bold text-slate-900">{inr(product.price)}</span>

          {stock !== null && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                outOfStock
                  ? "bg-red-100 text-red-700"
                  : lowStock
                  ? "bg-amber-100 text-amber-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {outOfStock ? "Out of stock" : lowStock ? `Only ${stock} left` : `${stock} in stock`}
            </span>
          )}
        </div>

        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button className="btn-secondary" onClick={handleCheck} disabled={checking}>
            {checking ? "Checking…" : "Check stock"}
          </button>
          <button className="btn-primary" onClick={handleAdd} disabled={outOfStock}>
            {added ? "Added ✓" : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}