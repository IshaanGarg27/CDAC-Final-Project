// src/components/Navbar.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle, FaBell, FaBars, FaTimes, FaSearch } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../stores/slices/authSlice";

/**
 * Navbar
 * - Theme: #22092C, #872341, #BE3144, #F05941 (solid)
 * - Features: search -> /products?search=..., notifications dropdown, profile menu, mobile menu
 */
export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false); // profile menu
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");

  const menuRef = useRef(null);
  const notifRef = useRef(null);
  const mobileRef = useRef(null);

  // redux state
  const user = useSelector((s) => s.auth?.user);
  const role = user?.role ?? "Guest";

  // use activityLogs slice if present for notifications
  const activityLogs = useSelector((s) => s.activityLogs?.list || []);
  const unreadCount = activityLogs.filter((a) => !a.read).length;

  // Close menus when clicking outside or press Escape
  useEffect(() => {
    function onDocClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (mobileRef.current && !mobileRef.current.contains(e.target)) {
        /* don't auto-close mobile here to avoid weird UX - keep default */
      }
    }
    function onKey(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setNotifOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const container = {
    hidden: { opacity: 0, y: -6, scale: 0.98 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.12 } },
    exit: { opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.1 } },
  };

  const THEME = {
    pageBg: "#22092C",
    cardBg: "#872341",
    accent: "#BE3144",
    accentAlt: "#F05941",
    textOnAccent: "#fff",
  };

  const handleLogout = () => {
    dispatch(logout());
    setMenuOpen(false);
    navigate("/login");
  };

  const onSearchSubmit = (e) => {
    e.preventDefault();
    const q = String(searchQ || "").trim();
    if (!q) {
      navigate("/products");
    } else {
      navigate(`/products?search=${encodeURIComponent(q)}`);
    }
    setSearchQ("");
    // close mobile menu if open (nice touch)
    setMobileOpen(false);
  };

  const openProductPage = () => {
    navigate("/products");
    setMobileOpen(false);
  };

  // Demo fallback notifications if activityLogs empty
  const notifs = activityLogs.length
    ? activityLogs.slice(0, 8)
    : [
        { id: "d1", text: "Welcome back — check latest stock insights", time: "Just now", read: false },
        { id: "d2", text: "Server backup completed", time: "2h ago", read: true },
      ];

  return (
    <header
      style={{ background: `linear-gradient(90deg, ${THEME.pageBg}, ${THEME.cardBg})` }}
      className="w-full text-white shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* left: logo */}
          <div className="flex items-center gap-4">
            <button
              className="inline-flex lg:hidden p-2 rounded-md hover:opacity-90"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Open mobile menu"
            >
              {mobileOpen ? <FaTimes size={18} /> : <FaBars size={18} />}
            </button>

            <Link to="/" className="flex items-center gap-2" aria-label="Home">
              <div style={{ width: 40, height: 40, borderRadius: 8, background: THEME.accent, display: "flex", alignItems: "center", justifyContent: "center", color: THEME.textOnAccent, fontWeight: 800 }}>
                IP
              </div>

              <div className="hidden sm:block">
                <div className="text-lg font-extrabold tracking-tight">Inventory<span style={{ color: THEME.accentAlt }}>Pro</span></div>
                <div className="text-xs" style={{ color: "#F3DDE0" }}>Smart stock, smarter decisions</div>
              </div>
            </Link>
          </div>

          {/* center: search (hidden on xs) */}
          <div className="flex-1 hidden md:flex justify-center px-4">
            <form onSubmit={onSearchSubmit} className="w-full max-w-2xl">
              <div style={{ background: THEME.cardBg }} className="flex items-center gap-2 rounded-md p-1 border border-white/10">
                <input
                  aria-label="Search products"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Search products, SKU..."
                  className="flex-1 px-3 py-2 rounded-md bg-transparent text-white placeholder:text-white/60 outline-none"
                />
                <button type="submit" className="px-3 py-2 rounded-md" style={{ background: THEME.accent, color: THEME.textOnAccent }}>
                  <FaSearch />
                </button>
              </div>
            </form>
          </div>

          {/* right: actions */}
          <div className="flex items-center gap-3">
            {/* Quick links (hidden on small) */}
            <nav className="hidden lg:flex items-center gap-2">
              <Link to="/dashboard" className="px-3 py-2 rounded-md hover:bg-white/5">Dashboard</Link>
              <button onClick={openProductPage} className="px-3 py-2 rounded-md hover:bg-white/5">Products</button>
              {role === "admin" && <Link to="/companies" className="px-3 py-2 rounded-md hover:bg-white/5">Companies</Link>}
            </nav>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setNotifOpen((v) => !v); setMenuOpen(false); }}
                aria-haspopup="true"
                aria-expanded={notifOpen}
                className="relative p-2 rounded-md hover:bg-white/5"
              >
                <FaBell />
                {unreadCount > 0 && (
                  <span style={{ background: THEME.accentAlt }} className="absolute -top-1 -right-1 text-xs px-1 rounded-full text-[#071126] font-semibold">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    style={{ transformOrigin: "top right" }}
                    className="absolute right-0 mt-2 w-80 bg-white text-gray-900 rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-sm">Notifications</div>
                        <button onClick={() => {/* mark all read logic could go here */}} className="text-xs text-gray-500">Mark all</button>
                      </div>
                    </div>

                    <div style={{ maxHeight: 220, overflowY: "auto" }}>
                      {notifs.map((n) => (
                        <div key={n.id} className="px-4 py-3 hover:bg-gray-50 flex items-start gap-3">
                          <div style={{ width: 36, height: 36, borderRadius: 8, background: THEME.accent }} className="flex items-center justify-center text-sm font-bold text-white">
                            {n.text?.slice(0,2).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-medium">{n.text}</div>
                            <div className="text-xs text-gray-500">{n.time ?? "—"}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="px-4 py-2 border-t text-center">
                      <Link to="/activity-logs" onClick={() => setNotifOpen(false)} className="text-sm text-indigo-600">View all activity</Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile */}
            <div className="relative" ref={menuRef}>
              {!user ? (
                <Link to="/login" className="px-3 py-2 rounded-md" style={{ background: THEME.accent, color: THEME.textOnAccent }}>
                  Login
                </Link>
              ) : (
                <>
                  <button
                    onClick={() => { setMenuOpen((v) => !v); setNotifOpen(false); }}
                    className="flex items-center gap-2 p-2 rounded-md hover:bg-white/5"
                    aria-haspopup="true"
                    aria-expanded={menuOpen}
                  >
                    <FaUserCircle size={22} />
                    <div className="hidden sm:flex flex-col items-start">
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{user.name ?? user.email}</div>
                      <div style={{ fontSize: 11, color: "#F3DDE0" }} className="capitalize">{role}</div>
                    </div>
                  </button>

                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        variants={container}
                        initial="hidden"
                        animate="show"
                        exit="exit"
                        className="absolute right-0 mt-3 w-52 bg-white text-gray-800 rounded-xl shadow-lg border border-gray-200 py-3 z-50"
                        style={{ transformOrigin: "top right" }}
                      >
                        <div className="px-4 pb-2 border-b border-gray-200">
                          <p className="font-semibold text-sm">Signed in as</p>
                          <p className="text-xs text-gray-600 truncate">{user.email}</p>
                        </div>

                        <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block px-4 py-2 hover:bg-gray-100 text-sm">Dashboard</Link>
                        <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-4 py-2 hover:bg-gray-100 text-sm">Profile</Link>

                        {role === "admin" && (
                          <Link to="/companies" onClick={() => setMenuOpen(false)} className="block px-4 py-2 hover:bg-gray-100 text-sm">Companies</Link>
                        )}

                        <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100 text-sm">Logout</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.14 }}
            ref={mobileRef}
            className="lg:hidden"
            style={{ background: THEME.cardBg, borderTop: "1px solid rgba(255,255,255,0.03)" }}
          >
            <div className="px-4 py-4 space-y-3">
              <form onSubmit={onSearchSubmit}>
                <div className="flex items-center gap-2">
                  <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="Search products..." className="flex-1 px-3 py-2 rounded-md bg-[#6b2033] text-white outline-none" />
                  <button type="submit" className="px-3 py-2 rounded-md" style={{ background: THEME.accent, color: THEME.textOnAccent }}>
                    <FaSearch />
                  </button>
                </div>
              </form>

              <div className="flex flex-col gap-2">
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-md hover:bg-white/5">Dashboard</Link>
                <button onClick={() => { openProductPage(); }} className="px-3 py-2 rounded-md hover:bg-white/5 text-left">Products</button>
                {role === "admin" && <Link to="/companies" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-md hover:bg-white/5">Companies</Link>}
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-md hover:bg-white/5">Profile</Link>

                {!user ? (
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-md" style={{ background: THEME.accent, color: THEME.textOnAccent }}>Login</Link>
                ) : (
                  <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="px-3 py-2 rounded-md" style={{ background: THEME.accentAlt, color: "#071126" }}>
                    Logout
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
