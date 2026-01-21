// src/pages/LandingPage.jsx
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

/**
 * Full LandingPage component — Dark theme (cool teal accents)
 * Paste into src/pages/LandingPage.jsx
 *
 * Requires: tailwindcss, framer-motion, react-router-dom, react-redux (for isLoggedIn)
 */

/* -------------------------
   THEME
   ------------------------- */
const THEME = {
  bgDeep: "#0B1220",
  bgDeep2: "#071126",
  accent: "#00D1B2",   // primary CTA
  accentSoft: "#8BE9FF",
  highlight: "#2DD4BF",
  glass: "rgba(255,255,255,0.04)",
};

const FEATURES = [
  { id: 1, title: "Smart Reordering", desc: "Auto-restock suggestions with demand forecasting." },
  { id: 2, title: "Barcode & Scanning", desc: "Fast barcode scanning workflow for receiving and sale." },
  { id: 3, title: "Multi-Location", desc: "Sync inventory across stores, warehouses & online." },
  { id: 4, title: "Analytics & Alerts", desc: "Custom alerts for low stock, expiry, and trends." },
  { id: 5, title: "Supplier Portal", desc: "Streamline purchase orders & supplier communications." },
  { id: 6, title: "POS Integration", desc: "Plug into any POS for real-time sales updates." },
];

const PRODUCTS = [
  { id: 1, name: "Smart Controller", cat: "Hardware", price: 129, desc: "Edge device for scanning & syncing" },
  { id: 2, name: "Inventory Sync Pro", cat: "Software", price: 39, desc: "Realtime cloud sync & history" },
  { id: 3, name: "Analytics Pack", cat: "Addon", price: 19, desc: "Advanced charts and exports" },
  { id: 4, name: "Warehouse Kit", cat: "Hardware", price: 229, desc: "Scanner, dock, and starter pack" },
  { id: 5, name: "Multi-store License", cat: "Software", price: 99, desc: "Manage multiple locations" },
];

const TESTIMONIALS = [
  { name: "Asha Patel", title: "Store Manager", quote: "InventoryPro cut our stockouts by 70% — setup was painless." },
  { name: "Daniel Cruz", title: "Operations Lead", quote: "Real-time visibility means no surprises at month end." },
  { name: "Priya Singh", title: "Procurement", quote: "PO automation saved us hours every week." },
];

export default function LandingPage() {
  // get login state if available
  const user = useSelector?.((s) => s?.auth?.user) ?? null;
  const isLoggedIn = !!user;

  // Nav
  const [mobileOpen, setMobileOpen] = useState(false);

  // Demo modal
  const [showDemo, setShowDemo] = useState(false);

  // Product interactions
  const [cartModal, setCartModal] = useState(null); // { product, qty }
  const [detailsModal, setDetailsModal] = useState(null); // product
  const [qrModal, setQrModal] = useState(null); // { title, url }

  // filters
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // testimonials
  const [testIdx, setTestIdx] = useState(0);
  const testTimer = useRef(null);

  useEffect(() => {
    testTimer.current = setInterval(() => setTestIdx((i) => (i + 1) % TESTIMONIALS.length), 4500);
    return () => clearInterval(testTimer.current);
  }, []);

  const categories = ["All", ...Array.from(new Set(PRODUCTS.map((p) => p.cat)))];
  const filtered = PRODUCTS.filter((p) => {
    return (activeCategory === "All" || p.cat === activeCategory) &&
      p.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // QR SVG generator (simple decorative QR-like)
  function generateQrSvgDataUrl(text) {
    const size = 260;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}'>
      <rect width='100%' height='100%' fill='white'/>
      <rect x='12' y='12' width='70' height='70' fill='${THEME.accent}' rx='8' />
      <rect x='178' y='12' width='70' height='70' fill='${THEME.accent}' rx='8' />
      <rect x='12' y='178' width='70' height='70' fill='${THEME.accent}' rx='8' />
      <g fill='${THEME.bgDeep}'>
        ${[...Array(36)].map((_,i)=>{
          const col = i % 6; const row = Math.floor(i/6);
          const w = 10; const gap = 4;
          const x = 110 + col * (w + gap);
          const y = 20 + row * (w + gap);
          const on = ((text.charCodeAt(i % text.length) || 0) + i) % 3 === 0;
          return on ? `<rect x='${x}' y='${y}' width='${w}' height='${w}' />` : "";
        }).join("")}
      </g>
      <rect x='12' y='12' width='236' height='236' fill='none' stroke='${THEME.accentSoft}' stroke-width='2' rx='12' />
      <foreignObject x='16' y='220' width='228' height='30'>
        <div xmlns='http://www.w3.org/1999/xhtml' style='font-family:Inter,system-ui,Arial;color:${THEME.bgDeep};font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>
          ${text}
        </div>
      </foreignObject>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  // buy flow (mock)
  function openBuy(product) {
    setCartModal({ product, qty: 1 });
  }
  function confirmPurchase() {
    // Replace with real checkout API
    setCartModal(null);
    alert("Purchase simulated (mock). Replace with your checkout flow.");
  }

  // details
  function openDetails(product) { setDetailsModal(product); }

  // open QR for growth or contact
  function openQrFor(action, product) {
    let url;
    if (action === "growth") url = `https://inventorypro.example.com/try-growth?product=${encodeURIComponent(product?.name || "")}`;
    else if (action === "contact") url = `https://inventorypro.example.com/contact-sales?plan=${encodeURIComponent(product?.name || "Enterprise")}`;
    else url = "https://inventorypro.example.com";
    setQrModal({ title: action === "growth" ? "Try Growth — Scan to open" : "Contact Sales — Scan to request", url });
  }

  // hero background subtle pattern (no external required, using CSS gradient)
  const heroGradient = `radial-gradient(1200px 400px at 10% 20%, rgba(0,209,178,0.07), transparent 8%), linear-gradient(180deg, ${THEME.bgDeep} 0%, ${THEME.bgDeep2} 100%)`;

  return (
    <div className="min-h-screen text-gray-100" style={{ background: heroGradient }}>
      {/* NAV */}
      <nav className="sticky top-0 z-40" style={{ background: "rgba(5,7,10,0.45)", backdropFilter: "blur(6px)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3">
              <div style={{ background: THEME.accent }} className="p-2 rounded-md shadow">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <rect width="24" height="24" rx="6" fill="white" opacity="0.04" />
                  <path d="M5 12h14M12 5v14" stroke="#071126" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="font-extrabold tracking-tight">Inventory<span style={{ color: THEME.accentSoft }}>Pro</span></div>
            </Link>

            <div className="hidden md:flex items-center gap-6 text-sm">
              <a href="#features" className="hover:underline">Features</a>
              <a href="#products" className="hover:underline">Products</a>
              <a href="#pricing" className="hover:underline">Pricing</a>
              <a href="#testimonials" className="hover:underline">Customers</a>
              <a href="#faq" className="hover:underline">FAQ</a>

              {!isLoggedIn ? (
                <div className="flex gap-3">
                  <Link to="/login" className="px-4 py-2 rounded-md border border-white/10">Log in</Link>
                  <Link to="/companies/register" className="px-4 py-2 rounded-md" style={{ background: THEME.accent, color: "#071126", fontWeight: 700 }}>Get Started</Link>
                </div>
              ) : (
                <Link to="/dashboard" className="px-4 py-2 rounded-md" style={{ background: THEME.accent, color: "#071126", fontWeight: 700 }}>Dashboard</Link>
              )}
            </div>

            <div className="md:hidden">
              <button onClick={() => setMobileOpen(v => !v)} className="p-2 rounded-md border border-white/6">
                {mobileOpen ? "✕" : "☰"}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-black/30 px-4 py-4">
            <div className="flex flex-col gap-3">
              <a href="#features" onClick={() => setMobileOpen(false)}>Features</a>
              <a href="#products" onClick={() => setMobileOpen(false)}>Products</a>
              <a href="#pricing" onClick={() => setMobileOpen(false)}>Pricing</a>
              <a href="#testimonials" onClick={() => setMobileOpen(false)}>Customers</a>
              <a href="#faq" onClick={() => setMobileOpen(false)}>FAQ</a>
              <div>
                {!isLoggedIn ? (
                  <>
                    <Link to="/login" className="block px-4 py-2 rounded-md border border-white/10 mb-2">Log in</Link>
                    <Link to="/companies/register" className="block px-4 py-2 rounded-md" style={{ background: THEME.accent, color: "#071126" }}>Get Started</Link>
                  </>
                ) : (
                  <Link to="/dashboard" className="block px-4 py-2 rounded-md" style={{ background: THEME.accent, color: "#071126" }}>Dashboard</Link>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* HERO */}
      <header className="py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <motion.div initial={{ opacity: 0, x: -36 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="space-y-6">
            <div className="inline-flex items-center gap-3 bg-white/6 px-3 py-1 rounded-full text-sm">
              <span style={{ color: THEME.accent }}>Trusted by 1,200+ stores</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              Inventory software for modern stores — <span style={{ background: `linear-gradient(90deg, ${THEME.accent}, ${THEME.accentSoft})`, WebkitBackgroundClip: "text", color: "transparent" }}>fast, reliable, effortless.</span>
            </h1>

            <p className="text-gray-300 max-w-xl">
              Manage stock, suppliers and sales with clarity. Avoid stockouts, reduce overstock, and automate the tasks you hate.
            </p>

            <div className="flex gap-3 flex-wrap">
              <Link to={isLoggedIn ? "/dashboard" : "/companies/register"} className="inline-flex items-center gap-2 px-5 py-3 rounded-lg" style={{ background: THEME.accent, color: "#071126", fontWeight: 700 }}>
                Get started — it's free
              </Link>

              <button onClick={() => setShowDemo(true)} className="px-4 py-3 rounded-lg border border-white/10">Watch demo</button>

              <button onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })} className="px-4 py-3 rounded-lg border border-white/10">Explore features</button>
            </div>

            <div className="flex gap-3 mt-4">
              <div className="bg-white/5 p-3 rounded-lg">
                <div className="text-sm text-gray-300">Saved on average</div>
                <div className="text-lg font-semibold mt-1">~$2,400 / mo</div>
              </div>
              <div className="bg-white/5 p-3 rounded-lg">
                <div className="text-sm text-gray-300">Uptime</div>
                <div className="text-lg font-semibold mt-1">99.99%</div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }} className="relative">
            <div className="bg-gradient-to-br from-white/2 to-transparent rounded-2xl shadow-2xl p-5 border border-white/6">
              <div className="p-3 flex items-center justify-between border-b border-white/6">
                <div>
                  <div className="text-sm text-gray-300">Warehouse A</div>
                  <div className="text-xl font-semibold">Real-time Overview</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-300">Sync</div>
                  <div style={{ color: THEME.accent }} className="font-semibold">Online</div>
                </div>
              </div>

              <div className="p-4 grid grid-cols-2 gap-4">
                <div className="bg-white/6 p-4 rounded-lg">
                  <div className="text-sm text-gray-300">Low Stock Items</div>
                  <div className="text-2xl font-bold mt-2">12</div>
                </div>
                <div className="bg-white/6 p-4 rounded-lg">
                  <div className="text-sm text-gray-300">Pending POs</div>
                  <div className="text-2xl font-bold mt-2">5</div>
                </div>
                <div className="col-span-2 bg-gradient-to-r from-transparent to-white/5 p-3 rounded-lg">
                  <div className="text-sm text-gray-300">Forecast (next 30d)</div>
                  <div className="mt-2 w-full h-20 bg-black/20 rounded-md flex items-center justify-center text-gray-400">[Mini chart]</div>
                </div>
              </div>

              <div className="p-3 border-t border-white/6 flex items-center justify-between">
                <div className="text-sm text-gray-300">Last synced 2m ago</div>
                <div className="text-xs text-gray-400">Version v1.8.3</div>
              </div>
            </div>
          </motion.div>
        </div>
      </header>

      {/* Demo modal */}
      {showDemo && (
        <Modal onClose={() => setShowDemo(false)} title="Live demo — InventoryPro">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-black/20 rounded-lg p-4 min-h-[180px] flex items-center justify-center text-gray-300">[Demo video / iframe]</div>
            <div>
              <div className="text-sm text-gray-400">What you'll see:</div>
              <ul className="text-sm mt-2 space-y-2">
                <li>• Fast product search & stock update</li>
                <li>• Automated reorder suggestions</li>
                <li>• Purchase order automation</li>
              </ul>
              <div className="mt-4">
                <Link to={isLoggedIn ? "/dashboard" : "/companies/register"} className="px-4 py-2" style={{ background: THEME.accent, color: "#071126", fontWeight: 700 }}>Try it now</Link>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* FEATURES */}
      <section id="features" className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold mb-4">Powerful features your team will love</h2>
          <p className="text-gray-400 mb-6">Designed for speed, accuracy, and scale.</p>

          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.article key={f.id} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="bg-white/4 p-6 rounded-xl border border-white/6 hover:scale-[1.02] transition">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{f.title}</h3>
                    <p className="text-gray-400 mt-2 text-sm">{f.desc}</p>
                  </div>
                  <div style={{ color: THEME.accent }} className="font-bold text-xl">➤</div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCTS (IMAGE-FREE, EVEN BOXES) */}
      <section id="products" className="py-16 relative z-20" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.02), rgba(0,0,0,0.10))" }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-center justify-between mb-8 gap-4">
            <div>
              <h2 className="text-3xl font-bold">Product showcase</h2>
              <p className="text-gray-300 max-w-lg">Choose the tools that best fit your business and scale as you grow.</p>
            </div>

            <div className="flex gap-3 items-center">
              <input value={searchQuery} onChange={(e)=>setSearchQuery(e.target.value)} placeholder="Search products..." className="px-4 py-2 bg-white/6 rounded-md border border-white/12 w-56 md:w-64 text-gray-900" />
              <select value={activeCategory} onChange={(e)=>setActiveCategory(e.target.value)} className="px-3 py-2 bg-white/6 rounded-md border border-white/12 text-gray-900">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => (
              <motion.div key={p.id} whileHover={{ y: -6 }} className="flex flex-col justify-between rounded-xl border border-white/12 bg-black/30 p-6 shadow min-h-[260px]">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">{p.name}</h3>
                      <div className="text-sm text-gray-400 mt-1">{p.cat}</div>
                    </div>
                    <div className="text-lg font-bold" style={{ color: THEME.accent }}>{`$${p.price}`}</div>
                  </div>

                  <p className="text-gray-300 mt-4 text-sm leading-relaxed">{p.desc}</p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <button onClick={()=>openBuy(p)} className="px-4 py-2 rounded-md text-sm font-semibold flex-1" style={{ background: THEME.accent, color: "#071126" }}>Buy</button>
                  <button onClick={()=>openDetails(p)} className="px-4 py-2 rounded-md text-sm border border-white/12">Details</button>
                  <button onClick={()=>openQrFor("growth", p)} className="px-4 py-2 rounded-md text-sm border border-white/12">Try Growth</button>
                  <button onClick={()=>openQrFor("contact", p)} className="px-4 py-2 rounded-md text-sm border border-white/12">Contact Sales</button>
                </div>
              </motion.div>
            ))}

            {filtered.length === 0 && <div className="col-span-full text-center text-gray-400 py-10">No products found for “{searchQuery}”</div>}
          </div>
        </div>
      </section>

      {/* QR modal */}
      {qrModal && (
        <Modal onClose={()=>setQrModal(null)} title={qrModal.title || "Scan"}>
          <div className="flex flex-col items-center gap-4">
            <img src={generateQrSvgDataUrl(qrModal.url)} alt="QR code" width={260} height={260} style={{ borderRadius: 12 }} />
            <div className="text-sm text-gray-300 break-words max-w-xs text-center">{qrModal.url}</div>
            <div className="flex gap-3">
              <a href={qrModal.url} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-md" style={{ background: THEME.accent, color: "#071126" }}>Open link</a>
              <button className="px-4 py-2 rounded-md border border-white/12" onClick={()=>navigator.clipboard?.writeText(qrModal.url).then(()=>alert("Link copied"))}>Copy</button>
            </div>
          </div>
        </Modal>
      )}

      {/* details modal */}
      {detailsModal && (
        <Modal onClose={()=>setDetailsModal(null)} title={detailsModal.name}>
          <div>
            <div className="text-gray-300">{detailsModal.desc}</div>
            <div className="text-sm text-gray-400 mt-2">Category: {detailsModal.cat}</div>
            <div className="text-lg font-bold mt-4" style={{ color: THEME.accent }}>${detailsModal.price}</div>

            <div className="mt-6 flex gap-3">
              <button onClick={() => { setDetailsModal(null); openBuy(detailsModal); }} className="px-4 py-2 rounded-md" style={{ background: THEME.highlight }}>Buy now</button>
              <button onClick={()=>setDetailsModal(null)} className="px-4 py-2 rounded-md border border-white/12">Close</button>
            </div>
          </div>
        </Modal>
      )}

      {/* cart modal */}
      {cartModal && (
        <Modal onClose={()=>setCartModal(null)} title={`Checkout — ${cartModal.product.name}`}>
          <div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-md bg-white/6 flex items-center justify-center text-gray-300">Item</div>
              <div>
                <div className="font-semibold">{cartModal.product.name}</div>
                <div className="text-sm text-gray-400">${cartModal.product.price} each</div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <label className="text-sm">Quantity</label>
              <input type="number" value={cartModal.qty} min={1} onChange={(e)=>setCartModal({...cartModal, qty: Math.max(1, Number(e.target.value || 1))})} className="w-20 px-3 py-2 bg-white/6 rounded-md border border-white/12" />
            </div>

            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-gray-400">Total</div>
              <div className="text-lg font-bold" style={{ color: THEME.accent }}>${(cartModal.product.price * cartModal.qty).toFixed(2)}</div>
            </div>

            <div className="mt-6 flex gap-3">
              <button onClick={confirmPurchase} className="px-4 py-2 rounded-md" style={{ background: THEME.accent, color: "#071126" }}>Confirm purchase</button>
              <button onClick={()=>setCartModal(null)} className="px-4 py-2 rounded-md border border-white/12">Cancel</button>
            </div>
          </div>
        </Modal>
      )}

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-16">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h3 className="text-2xl font-bold mb-4">Trusted by teams who ship better</h3>

          <motion.blockquote key={testIdx} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="bg-white/4 p-8 rounded-xl border border-white/6">
            <p className="text-lg text-gray-200">“{TESTIMONIALS[testIdx].quote}”</p>
            <footer className="mt-4 text-sm text-gray-400">— {TESTIMONIALS[testIdx].name}, <span className="text-gray-500">{TESTIMONIALS[testIdx].title}</span></footer>
          </motion.blockquote>

          <div className="flex items-center justify-center gap-3 mt-4">
            {TESTIMONIALS.map((_, i) => (
              <button key={i} onClick={()=>setTestIdx(i)} className={`w-3 h-3 rounded-full ${i===testIdx ? "bg-white" : "bg-white/20"}`} aria-label={`Show testimonial ${i+1}`} />
            ))}
          </div>
        </div>
      </section>

      {/* PRICING + FAQ + Newsletter */}
      <section id="pricing" className="py-14">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold mb-4">Simple pricing. No surprises.</h2>
          <p className="text-gray-400 mb-8">Start free. Upgrade as you grow.</p>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl border border-white/12 bg-black/30">
              <div className="text-sm text-gray-300">Starter</div>
              <div className="text-2xl font-bold mt-2">$0 / mo</div>
              <ul className="text-sm text-gray-300 mt-4 space-y-2"><li>• Basic inventory</li><li>• Single location</li></ul>
              <div className="mt-6"><button className="px-4 py-2 rounded-md" style={{ background: THEME.accent, color: "#071126" }}>Start free</button></div>
            </div>

            <div className="p-6 rounded-xl border border-white/12 bg-gradient-to-br from-transparent to-white/5">
              <div className="text-sm text-gray-300">Growth</div>
              <div className="text-2xl font-bold mt-2" style={{ color: THEME.accent }}>$49 / mo</div>
              <ul className="text-sm text-gray-300 mt-4 space-y-2"><li>• Multi-location</li><li>• PO automation</li></ul>
              <div className="mt-6 flex gap-3">
                <button onClick={()=>openQrFor("growth", null)} className="px-4 py-2 rounded-md" style={{ background: THEME.highlight }}>Try Growth</button>
                <button className="px-4 py-2 rounded-md border border-white/12">Compare</button>
              </div>
            </div>

            <div className="p-6 rounded-xl border border-white/12 bg-black/30">
              <div className="text-sm text-gray-300">Enterprise</div>
              <div className="text-2xl font-bold mt-2">$249 / mo</div>
              <ul className="text-sm text-gray-300 mt-4 space-y-2"><li>• Custom SLA</li><li>• Onboarding</li></ul>
              <div className="mt-6"><button onClick={()=>openQrFor("contact", null)} className="px-4 py-2 rounded-md" style={{ background: THEME.accent }}>Contact Sales</button></div>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="py-12 bg-black/10">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-2xl font-bold mb-4">Frequently asked questions</h3>
            <Accordion items={[
              { q: "How long is the trial?", a: "14-day fully featured free trial. No credit card needed." },
              { q: "Can I migrate my data?", a: "Yes — CSV import tools + assisted migration for Enterprise." },
              { q: "Do you offer on-premise?", a: "We offer hybrid solutions for large customers — contact sales." },
            ]} />
          </div>

          <div>
            <h3 className="text-2xl font-bold mb-4">Get product updates & tips</h3>
            <form onSubmit={(e)=>{ e.preventDefault(); alert("Subscribed (mock)"); }} className="bg-white/4 p-6 rounded-xl border border-white/12">
              <div className="flex gap-3 items-center">
                <input placeholder="you@company.com" className="flex-1 px-4 py-3 bg-transparent border border-white/12 rounded-md" />
                <button type="submit" className="px-4 py-3 rounded-md" style={{ background: THEME.accent }}>Subscribe</button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-6">
          <div>
            <div className="font-extrabold text-lg">Inventory<span style={{ color: THEME.accentSoft }}>Pro</span></div>
            <p className="text-gray-400 mt-3">Tools to run inventory across stores and warehouses — simpler, faster, smarter.</p>
          </div>

          <div className="text-sm text-gray-400">
            <div className="mb-2 font-semibold">Product</div>
            <ul className="space-y-2"><li><a href="#features">Features</a></li><li><a href="#products">Products</a></li></ul>
          </div>

          <div className="text-sm text-gray-400">
            <div className="mb-2 font-semibold">Company</div>
            <ul className="space-y-2"><li><a href="#faq">FAQ</a></li><li><a href="/companies/register">Get started</a></li></ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 mt-8 border-t border-white/6 pt-6 text-center text-gray-400">
          © {new Date().getFullYear()} InventoryPro. All rights reserved.
        </div>
      </footer>

      {/* Modals */}
      {/** Modal components below inlined **/}
      {/** (Modal, Accordion defined further down) **/}
      {/** Already used above in conditionals **/}
      {/* note: modal markup is declared below as components */}
    </div>
  );
}

/* -------------------------
   Helper components
   ------------------------- */

function Modal({ children, onClose, title }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <motion.div initial={{ scale: 0.98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative z-10 max-w-3xl w-full bg-slate-900 rounded-xl p-6 border border-white/6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold">{title}</h3>
          </div>
          <button aria-label="Close" onClick={onClose} className="text-gray-300">✕</button>
        </div>

        <div className="mt-4">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

function Accordion({ items = [] }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="space-y-3">
      {items.map((it, idx) => (
        <div key={idx} className="bg-white/4 rounded-xl border border-white/6 overflow-hidden">
          <button onClick={() => setOpen(open === idx ? null : idx)} className="w-full flex items-center justify-between px-4 py-3 text-left" aria-expanded={open === idx}>
            <span className="font-medium">{it.q}</span>
            <span className="text-accent">{open === idx ? "−" : "+"}</span>
          </button>
          {open === idx && <div className="px-4 pb-4 text-sm text-gray-300">{it.a}</div>}
        </div>
      ))}
    </div>
  );
}
