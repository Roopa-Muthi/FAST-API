import { NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";

const link = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
    isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"
  }`;

export default function NavBar() {
 const { cartCount } = useCart();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <span className="text-lg font-semibold tracking-tight">Order &amp; Inventory</span>
        <div className="flex items-center gap-1">
          <NavLink to="/" end className={link}>Shop</NavLink>
          <NavLink to="/cart" className={link}>
            Cart
            {cartCount > 0 && (
  <span className="ml-2 rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">{cartCount}</span>
)}
          </NavLink>
          <span className="mx-2 h-5 w-px bg-slate-200" />
          <NavLink to="/admin/products" className={link}>Products</NavLink>
          <NavLink to="/admin/inventory" className={link}>Inventory</NavLink>
        </div>
      </nav>
    </header>
  );
}