import { Link, useLocation } from "react-router-dom";

const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

const statusStyles = {
  confirmed: "bg-green-100 text-green-700",
  paid: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  failed: "bg-red-100 text-red-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function OrderConfirmation() {
  // ADAPT: read the order the same way your old file does. This assumes Checkout
  // navigates with navigate("/order-confirmation", { state: { order, name } }).
  const { state } = useLocation();
  const order = state?.order;
  const name = state?.name ?? order?.customer_name;
  const email = order?.customer_email;

  // Direct visit or page refresh: there is no order data to show
  if (!order) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <p className="text-lg font-medium text-slate-700">No recent order to show</p>
        <p className="mt-1 text-sm text-slate-500">Place an order and its details will appear here.</p>
        <Link to="/" className="btn-primary mt-6">Continue shopping</Link>
      </div>
    );
  }

  const status = String(order.status ?? "confirmed").toLowerCase();
  const items = order.items ?? []; // ADAPT: only shown if your API returns line items
  const total = order.total ?? order.total_amount; // ADAPT: your total field name

  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        {/* Success icon */}
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
          <svg
            className="h-7 w-7 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="mt-5 text-center text-2xl font-semibold text-slate-900">
          Order confirmed
        </h1>
        <p className="mt-2 text-center text-slate-500">
          {name ? `Thank you, ${name}! ` : "Thank you! "}
          {email
            ? `We'll send a confirmation to ${email}.`
            : "We'll send you a confirmation email."}
        </p>

        {/* Order details */}
        <dl className="mt-8 divide-y divide-slate-100 rounded-xl border border-slate-200 text-sm">
          <div className="flex items-center justify-between px-4 py-3">
            <dt className="text-slate-500">Order number</dt>
            <dd className="font-mono font-medium text-slate-900">#{order.id}</dd>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <dt className="text-slate-500">Status</dt>
            <dd>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                  statusStyles[status] ?? "bg-slate-100 text-slate-700"
                }`}
              >
                {status}
              </span>
            </dd>
          </div>
          {total != null && (
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="text-slate-500">Total</dt>
              <dd className="font-semibold text-slate-900">{inr(total)}</dd>
            </div>
          )}
        </dl>

        {items.length > 0 && (
          <ul className="mt-6 divide-y divide-slate-100 text-sm">
            {items.map((item, i) => (
              <li key={item.id ?? i} className="flex justify-between py-2">
                <span className="text-slate-700">
                  {item.name ?? `Product ${item.product_id}`} × {item.quantity}
                </span>
                {item.price != null && (
                  <span className="font-medium text-slate-900">
                    {inr(item.price * item.quantity)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link to="/" className="btn-primary">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}