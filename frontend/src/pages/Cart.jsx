import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

export default function Cart() {
  // ADAPT: use the exact names your CartContext exposes (check its provider's `value`)
  const { cart, removeFromCart } = useCart();
  const items = cart ?? [];

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <p className="text-lg font-medium text-slate-700">Your cart is empty</p>
        <p className="mt-1 text-sm text-slate-500">Add a few products to get started.</p>
        <Link to="/" className="btn-primary mt-6">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Your cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-3 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.product_id}
              className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-indigo-50 to-slate-100 text-2xl font-bold text-indigo-300">
                {item.name?.charAt(0)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">{item.name}</p>
                <p className="text-sm text-slate-500">
                  {inr(item.price)} × {item.quantity}
                </p>
              </div>

              <div className="text-right">
                <p className="font-semibold text-slate-900">{inr(item.price * item.quantity)}</p>
                <button
                  className="mt-1 text-sm text-red-600 hover:underline"
                  onClick={() => removeFromCart(item.product_id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900">Order summary</h2>
          <div className="mt-4 flex justify-between text-sm text-slate-600">
            <span>Subtotal</span>
            <span>{inr(total)}</span>
          </div>
          <div className="mt-2 flex justify-between text-sm text-slate-600">
            <span>Shipping</span>
            <span className="text-green-600">Free</span>
          </div>
          <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-lg font-semibold">
            <span>Total</span>
            <span>{inr(total)}</span>
          </div>
          <Link to="/checkout" className="btn-primary mt-6 w-full">
            Proceed to checkout
          </Link>
          <Link to="/" className="mt-3 block text-center text-sm text-slate-500 hover:text-slate-700">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}