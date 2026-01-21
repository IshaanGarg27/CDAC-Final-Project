// src/layouts/AppLayout.jsx
import React from "react";
import { Link, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

/**
 * Modern AppLayout — dark theme, left nav, topbar, content area
 * Replace your previous AppLayout with this component (or adapt).
 */

export default function AppLayout() {
  const user = useSelector((s) => s.auth?.user);
  const name = user?.name || "User";

  return (
    <div className="min-h-screen flex">
      {/* SIDEBAR */}
      <aside className="w-64 hidden md:block" style={{ background: "linear-gradient(180deg, rgba(2,6,23,0.9), rgba(5,9,20,0.95))", borderRight: "1px solid rgba(255,255,255,0.04)" }}>
        <div className="h-16 flex items-center px-5">
          <Link to="/" className="font-extrabold text-lg">
            <span style={{ color: "var(--accent-soft)" }}>Inventory</span><span style={{ color: "var(--accent)" }}>Pro</span>
          </Link>
        </div>

        <nav className="px-3 py-6 space-y-1">
          <NavItem to="/dashboard" label="Dashboard" />
          <NavItem to="/products" label="Products" />
          <NavItem to="/sales" label="Sales" />
          <NavItem to="/purchase" label="Purchase" />
          <NavItem to="/companies" label="Companies" />
        </nav>

        <div className="mt-auto px-4 py-6 text-sm text-gray-400">
          Signed in as <div className="font-medium text-gray-200">{name}</div>
        </div>
      </aside>

      {/* MOBILE TOPBAR */}
      <header className="md:hidden w-full p-3 border-b border-white/6 bg-transparent">
        <div className="flex items-center justify-between">
          <Link to="/" className="font-extrabold">InventoryPro</Link>
          <div>
            <Link to="/profile" className="inline-flex items-center w-9 h-9 rounded-full bg-white/5 justify-center">👤</Link>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-1 page-shell p-6 overflow-auto">
        {/* content wrapper - this removes any white boxed container */}
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function NavItem({ to, label }) {
  const activeStyle = { background: "linear-gradient(90deg, rgba(0,209,178,0.06), rgba(139,233,255,0.03))" };
  return (
    <Link to={to} className="block px-4 py-3 rounded-md text-gray-200 hover:text-white" style={{ textDecoration: "none" }}>
      {label}
    </Link>
  );
}
