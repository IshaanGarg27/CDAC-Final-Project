// src/pages/Dashboard.jsx
import React, { useEffect, useMemo, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { saveAs } from "file-saver";

import { fetchCompanies } from "../stores/slices/companySlice";
import { fetchProducts } from "../stores/slices/productSlice";

import StatCard from "../components/dashboard/StatCard";
import RevenueTrendChart from "../components/dashboard/RevenueTrendChart";
import StockChart from "../components/dashboard/StockChart";
import CompanyStatusChart from "../components/dashboard/CompanyStatusChart";
import Sparkline from "../components/dashboard/Sparkline";
import ProductTable from "../components/dashboard/ProductTable";
import CompanyModal from "../components/dashboard/CompanyModal";
import ProductModal from "../components/dashboard/ProductModal";

/* Theme consistent with LandingPage */
const THEME = {
  bg: "#0B1220",
  accent: "#00D1B2",
  accentSoft: "#8BE9FF",
  highlight: "#2DD4BF",
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const location = useLocation();

  // Redux data
  const user = useSelector((s) => s.auth?.user);
  const role = user?.role;
  const isAdmin = role === "admin";
  const isCompany = role === "company";

  const companies = useSelector((s) => s.companies?.list || []);
  const products = useSelector((s) => s.products?.list || []);

  // UI state
  const [filterText, setFilterText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showCompany, setShowCompany] = useState(null); // company object for modal
  const [showProduct, setShowProduct] = useState(null); // product object for modal
  const [live, setLive] = useState(true); // toggle "live" data simulation
  const [timeframe, setTimeframe] = useState("30d");

  // polling / auto refresh simulation (if live)
  useEffect(() => {
    if (!role) return;
    if (isAdmin) dispatch(fetchCompanies());
    if (isCompany) dispatch(fetchProducts());
  }, [dispatch, role, location.pathname]);

  // simulate live metric updates for demo (non-destructive)
  const [revenueSeries, setRevenueSeries] = useState(() =>
    Array.from({ length: 30 }, (_, i) => 1000 + Math.round(Math.random() * 1000 + i * 30))
  );
  const liveRef = useRef(revenueSeries);
  useEffect(() => { liveRef.current = revenueSeries; }, [revenueSeries]);

  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => {
      // push new datapoint and drop oldest
      setRevenueSeries((prev) => {
        const next = prev.slice(1);
        next.push(prev[prev.length - 1] + Math.round((Math.random() - 0.4) * 300));
        return next;
      });
    }, 2500);
    return () => clearInterval(t);
  }, [live]);

  // computed metrics
  const totalCompanies = companies.length;
  const activeCompanies = companies.filter((c) => c.active).length;
  const inactiveCompanies = totalCompanies - activeCompanies;

  const totalProducts = products.length;
  const avgStock = products.length ? Math.round(products.reduce((s, p) => s + (Number(p.quantity) || 0), 0) / products.length) : 0;
  const lowStockCount = products.filter((p) => (Number(p.quantity) || 0) <= (Number(p.reorderLevel) || 5)).length;
  const totalRevenue = revenueSeries.reduce((s, x) => s + x, 0);

  // categories for filter dropdown
  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.cat || p.category || "Other"));
    return ["All", ...Array.from(set)];
  }, [products]);

  // filtered products -> passed to table & charts
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesText = !filterText || (p.name || "").toLowerCase().includes(filterText.toLowerCase());
      const matchesCat = categoryFilter === "All" || (p.cat || p.category || "Other") === categoryFilter;
      return matchesText && matchesCat;
    });
  }, [products, filterText, categoryFilter]);

  // export CSV of products table
  function exportCSV() {
    const headers = ["id", "name", "category", "price", "quantity", "reorderLevel"];
    const rows = filteredProducts.map((p) =>
      headers.map((h) => `"${String(p[h] ?? p[h === "category" ? "cat" : h] ?? "")}"`).join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `products-${new Date().toISOString().slice(0,10)}.csv`);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <div className="text-sm text-gray-400 mt-1">Overview & insights</div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-sm text-gray-300">Live</div>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={live} onChange={() => setLive((v) => !v)} className="form-checkbox h-4 w-4" />
          </label>

          <select value={timeframe} onChange={(e) => setTimeframe(e.target.value)} className="px-3 py-2 bg-black/20 rounded-md border border-white/6 text-sm">
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>

          <button onClick={exportCSV} className="px-3 py-2 rounded-md text-sm bg-teal-400 text-black font-semibold">Export CSV</button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {isCompany && (
          <>
            <StatCard title="Total Products" value={totalProducts} accent={THEME.accent} />
            <StatCard title="Average Stock" value={avgStock} accent="#FBBF24" />
            <StatCard title="Low Stock" value={lowStockCount} accent="#FB7185" />
            <StatCard title="Est. Revenue" value={`$${(totalRevenue).toLocaleString()}`} accent="#60A5FA" />
          </>
        )}

        {isAdmin && (
          <>
            <StatCard title="Total Companies" value={totalCompanies} accent={THEME.accent} />
            <StatCard title="Active" value={activeCompanies} accent="#10B981" />
            <StatCard title="Inactive" value={inactiveCompanies} accent="#EF4444" />
            <StatCard title="Products (all)" value={products.length} accent="#60A5FA" />
          </>
        )}
      </div>

      {/* Small sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Sparkline title="Sales (7d)" values={revenueSeries.slice(-7)} color={THEME.accent} />
        <Sparkline title="Stock flux" values={filteredProducts.slice(0,7).map((p,i)=> (p.quantity||0) - (p.prevQuantity||0 || 0) )} color="#F97316" />
        <Sparkline title="Orders" values={[12,18,10,22,15,19,25]} color="#60A5FA" />
      </div>

      {/* Charts & activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 p-5 rounded-xl border border-white/6 bg-black/30">
          <RevenueTrendChart title="Revenue trend" series={timeframe === "7d" ? revenueSeries.slice(-7) : timeframe === "30d" ? revenueSeries : Array.from({length:90}, (_,i)=>1000 + i*20)} />
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-black/20 p-4 rounded-md border border-white/6">
              <StockChart products={filteredProducts} />
            </div>
            <div className="bg-black/20 p-4 rounded-md border border-white/6">
              <CompanyStatusChart active={activeCompanies} inactive={inactiveCompanies} />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-5 rounded-xl border border-white/6 bg-black/30">
          <h3 className="font-semibold mb-3">Quick actions</h3>

          <div className="space-y-3">
            <button onClick={() => setShowCompany({})} className="w-full px-4 py-2 rounded-md bg-teal-400 text-black font-semibold">Create company</button>
            <button onClick={() => setShowProduct({})} className="w-full px-4 py-2 rounded-md border border-white/10">Add product</button>

            <div className="pt-2">
              <div className="text-sm text-gray-400">Filters</div>
              <input placeholder="Search products..." value={filterText} onChange={(e)=>setFilterText(e.target.value)} className="mt-2 w-full px-3 py-2 rounded-md bg-black/20 border border-white/6" />
              <select value={categoryFilter} onChange={(e)=>setCategoryFilter(e.target.value)} className="mt-2 w-full px-3 py-2 rounded-md bg-black/20 border border-white/6">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="mt-2 flex gap-2">
                <button onClick={() => { setFilterText(""); setCategoryFilter("All"); }} className="px-3 py-2 rounded-md border border-white/10">Reset</button>
                <button onClick={() => exportCSV()} className="px-3 py-2 rounded-md bg-teal-400 text-black font-semibold">Export filtered CSV</button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Product table */}
      <div className="p-5 rounded-xl border border-white/6 bg-black/30">
        <ProductTable
          products={filteredProducts}
          onEdit={(p) => setShowProduct(p)}
          onViewCompany={(c) => setShowCompany(c)}
        />
      </div>

      {/* Modals */}
      {showCompany !== null && (
        <CompanyModal company={showCompany} onClose={() => setShowCompany(null)} />
      )}
      {showProduct !== null && (
        <ProductModal product={showProduct} onClose={() => setShowProduct(null)} />
      )}
    </div>
  );
}
