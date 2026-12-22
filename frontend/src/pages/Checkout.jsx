import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api from "../api/client";

const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

export default function Checkout() {
  const navigate = useNavigate();
  // ADAPT: use the exact names your CartContext exposes
  const { cart, clearCart } = useCart();
  const items = cart ?? [];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      // ADAPT: copy the endpoint and payload field names from your old Checkout.jsx
      const res = await api.post("/orders/", {
        customer_name: name,
        customer_email: email,
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      });
      clearCart();
      // ADAPT: pass whatever your OrderConfirmation page reads (order id, status, name)
      navigate("/order-confirmation", { state: { order: res.data, name } });
    } catch (err) {
      const detail = err.response?.data?.detail;
      const message = Array.isArray(detail)
        ? detail.map((issue) => `${issue.loc?.at(-1) ?? "Request"}: ${issue.msg}`).join("; ")
        : detail;
      setError(
        typeof message === "string"
          ? message
          : "We couldn't place your order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <p className="text-lg font-medium text-slate-700">Nothing to check out</p>
        <p className="mt-1 text-sm text-slate-500">Your cart is empty.</p>
        <Link to="/" className="btn-primary mt-6">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Details form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2"
        >
          <h2 className="font-semibold text-slate-900">Your details</h2>
          <p className="mt-1 text-sm text-slate-500">
            We'll send your order confirmation to this email.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
                Full name
              </label>
              <input
                id="name"
                className="input"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="mt-6 flex items-center gap-4">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Placing order…" : `Place order · ${inr(total)}`}
            </button>
            <Link to="/cart" className="text-sm text-slate-500 hover:text-slate-700">
              Back to cart
            </Link>
          </div>
        </form>

        {/* Order summary */}
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900">Order summary</h2>

          <ul className="mt-4 divide-y divide-slate-100">
            {items.map((item) => (
              <li key={item.product_id} className="flex items-start justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{item.name}</p>
                  <p className="text-slate-500">Qty {item.quantity}</p>
                </div>
                <span className="font-medium text-slate-900">
                  {inr(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-2 flex justify-between text-sm text-slate-600">
            <span>Shipping</span>
            <span className="text-green-600">Free</span>
          </div>
          <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-lg font-semibold">
            <span>Total</span>
            <span>{inr(total)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}