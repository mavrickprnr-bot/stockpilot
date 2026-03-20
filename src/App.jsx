import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart, PieChart, Pie, Cell } from "recharts";
import {
  Package, TrendingUp, TrendingDown, AlertTriangle, Search, Plus,
  ArrowLeftRight, History, Truck, Download, X, Edit2, Trash2,
  Check, Camera, BarChart3, Layers, Warehouse, CircleDot,
  DollarSign, Calculator, FileText, CameraOff, ScanLine, Info, Settings, Shield
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// BRAND COLORS — Luxury Industrial: deep slate + copper/terracotta
// ═══════════════════════════════════════════════════════════════════════════════
const C = {
  bg: "#101318", surface: "#181c24", card: "#1e2330",
  border: "rgba(255,255,255,0.06)", borderHover: "rgba(255,255,255,0.12)",
  accent: "#c87941", accentLight: "#e09860", accentGlow: "rgba(200,121,65,0.15)",
  success: "#6b9e78", successBg: "rgba(107,158,120,0.12)",
  danger: "#c75f5f", dangerBg: "rgba(199,95,95,0.10)",
  warn: "#c7a84f", warnBg: "rgba(199,168,79,0.10)",
  info: "#5f8fc7", infoBg: "rgba(95,143,199,0.10)",
  text: "#e8e4df", textMuted: "#8b8680", textFaint: "#5a5550",
};

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════
const CATEGORIES = ["Frais", "Sec", "Boissons", "Emballages", "Surgelés", "Épices", "Autre"];
const UNITS = ["kg", "g", "L", "cL", "unité", "carton", "bouteille", "sachet"];
const REASONS_IN = ["Réception fournisseur", "Retour", "Inventaire correctif", "Autre"];
const REASONS_OUT = ["Vente", "Casse", "Périmé", "Consommation interne", "Autre"];
const PIE_COLORS = [C.accent, C.success, C.info, C.warn, C.danger, "#9b7ec8", C.textMuted];

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fmt = (n) => new Intl.NumberFormat("fr-CH", { style: "currency", currency: "CHF" }).format(n);
const fmtDate = (d) => new Date(d).toLocaleDateString("fr-CH", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const fmtShort = (d) => new Date(d).toLocaleDateString("fr-CH", { day: "2-digit", month: "short" });

// ═══════════════════════════════════════════════════════════════════════════════
// SVG LOGOS
// ═══════════════════════════════════════════════════════════════════════════════

// StockPilot App Logo
const Logo = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="44" height="44" rx="12" fill="url(#logo_grad)" stroke={C.accent} strokeWidth="1.5" />
    <path d="M14 32V18C14 16.9 14.9 16 16 16H32C33.1 16 34 16.9 34 18V32C34 33.1 33.1 34 32 34H16C14.9 34 14 33.1 14 32Z" stroke={C.text} strokeWidth="1.8" strokeLinejoin="round" fill="none"/>
    <path d="M14 22H34" stroke={C.text} strokeWidth="1.4" opacity="0.5"/>
    <path d="M20 16V13" stroke={C.accent} strokeWidth="2" strokeLinecap="round"/>
    <path d="M28 16V13" stroke={C.accent} strokeWidth="2" strokeLinecap="round"/>
    <rect x="19" y="26" width="4" height="4" rx="1" fill={C.accent} opacity="0.8"/>
    <rect x="25" y="26" width="4" height="4" rx="1" fill={C.success} opacity="0.6"/>
    <defs><linearGradient id="logo_grad" x1="2" y1="2" x2="46" y2="46"><stop offset="0%" stopColor="#1e2330"/><stop offset="100%" stopColor="#2a1f18"/></linearGradient></defs>
  </svg>
);

// Sidebar mini logo
const LogoMini = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="4" width="40" height="40" rx="10" fill={C.card} stroke={C.accent} strokeWidth="1.5"/>
    <path d="M15 31V19C15 18.4 15.4 18 16 18H32C32.6 18 33 18.4 33 19V31C33 31.6 32.6 32 32 32H16C15.4 32 15 31.6 15 31Z" stroke={C.accentLight} strokeWidth="1.5" fill="none"/>
    <path d="M15 23H33" stroke={C.textFaint} strokeWidth="1"/>
    <rect x="19" y="26" width="3.5" height="3.5" rx="0.8" fill={C.accent}/><rect x="25" y="26" width="3.5" height="3.5" rx="0.8" fill={C.success} opacity="0.7"/>
  </svg>
);

// MaisonMonroe — Full Logo
const MaisonMonroeLogo = ({ size = 120 }) => (
  <svg width={size} height={size * 0.45} viewBox="0 0 240 108" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "block" }}>
    <rect x="1" y="1" width="238" height="106" rx="8" stroke={C.accent} strokeWidth="1.5" fill="none" />
    <rect x="5" y="5" width="230" height="98" rx="5" stroke={C.accent} strokeWidth="0.5" opacity="0.3" fill="none" />
    <g transform="translate(20, 18)">
      <path d="M0 62V8L16 38L32 8V62" stroke={C.accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M40 62V8L56 38L72 8V62" stroke={C.accentLight} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </g>
    <line x1="108" y1="22" x2="108" y2="86" stroke={C.accent} strokeWidth="0.8" opacity="0.3"/>
    <text x="120" y="42" fontFamily="'Outfit', sans-serif" fontSize="13" fontWeight="600" letterSpacing="4" fill={C.textMuted}>MAISON</text>
    <text x="120" y="68" fontFamily="'Outfit', sans-serif" fontSize="22" fontWeight="800" letterSpacing="3" fill={C.text}>MONROE</text>
  </svg>
);

// MaisonMonroe — Compact Badge
const MaisonMonroeBadge = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 10 }}>
    <svg width="22" height="22" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="44" height="44" rx="10" fill={C.surface} stroke={C.accent} strokeWidth="1.5"/>
      <path d="M10 34V14L17.5 26L25 14V34" stroke={C.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M23 34V14L30.5 26L38 14V34" stroke={C.accentLight} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.7"/>
    </svg>
    <div style={{ fontSize: 10, fontWeight: 700, color: C.text, letterSpacing: 1.5, lineHeight: 1 }}>MAISON MONROE</div>
  </div>
);

// MaisonMonroe — Sidebar Monogram
const MMMonogram = () => (
  <svg width="28" height="28" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="44" height="44" rx="10" fill="none" stroke={C.accent} strokeWidth="1" opacity="0.4"/>
    <path d="M10 34V14L17.5 26L25 14V34" stroke={C.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M23 34V14L30.5 26L38 14V34" stroke={C.accentLight} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.6"/>
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════════
// PERSISTENCE HOOK
// ═══════════════════════════════════════════════════════════════════════════════
function useStore(key, initial) {
  const [data, setData] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial; }
    catch { return initial; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(data)); }, [key, data]);
  return [data, setData];
}

// ═══════════════════════════════════════════════════════════════════════════════
// DEMO DATA
// ═══════════════════════════════════════════════════════════════════════════════
const DEMO_SUPPLIERS = [
  { id: "s1", name: "Aligro", contact: "Jean Dupont", email: "commande@aligro.ch", phone: "022 123 45 67", deliveryDays: 2 },
  { id: "s2", name: "Prodega", contact: "Marie Favre", email: "info@prodega.ch", phone: "021 987 65 43", deliveryDays: 3 },
  { id: "s3", name: "Cave SA", contact: "Luca Rossi", email: "cave@vins.ch", phone: "027 555 12 34", deliveryDays: 5 },
];

const DEMO_PRODUCTS = [
  { id: "p1", name: "Filet de poulet", category: "Frais", quantity: 12, unit: "kg", minThreshold: 5, unitPrice: 14.5, avgCost: 14.2, supplierId: "s1", barcode: "7610000000001" },
  { id: "p2", name: "Riz basmati", category: "Sec", quantity: 45, unit: "kg", minThreshold: 10, unitPrice: 2.8, avgCost: 2.65, supplierId: "s1", barcode: "7610000000002" },
  { id: "p3", name: "Coca-Cola 33cL", category: "Boissons", quantity: 3, unit: "carton", minThreshold: 5, unitPrice: 18.0, avgCost: 17.5, supplierId: "s2", barcode: "5449000000996" },
  { id: "p4", name: "Huile d'olive", category: "Sec", quantity: 8, unit: "L", minThreshold: 3, unitPrice: 9.5, avgCost: 9.3, supplierId: "s1", barcode: "" },
  { id: "p5", name: "Saumon frais", category: "Frais", quantity: 2, unit: "kg", minThreshold: 4, unitPrice: 32.0, avgCost: 31.0, supplierId: "s2", barcode: "" },
  { id: "p6", name: "Barquettes alu", category: "Emballages", quantity: 200, unit: "unité", minThreshold: 50, unitPrice: 0.15, avgCost: 0.14, supplierId: "s2", barcode: "" },
  { id: "p7", name: "Pinot Noir 75cL", category: "Boissons", quantity: 24, unit: "bouteille", minThreshold: 12, unitPrice: 8.5, avgCost: 8.2, supplierId: "s3", barcode: "" },
  { id: "p8", name: "Frites surgelées", category: "Surgelés", quantity: 30, unit: "kg", minThreshold: 15, unitPrice: 3.2, avgCost: 3.1, supplierId: "s1", barcode: "" },
];

function genDemoMovements() {
  const m = []; const now = Date.now();
  for (let i = 29; i >= 0; i--) {
    const day = now - i * 86400000; const count = 1 + Math.floor(Math.random() * 3);
    for (let j = 0; j < count; j++) {
      const isIn = Math.random() > 0.55;
      const prod = DEMO_PRODUCTS[Math.floor(Math.random() * DEMO_PRODUCTS.length)];
      m.push({ id: uid(), productId: prod.id, type: isIn ? "in" : "out", quantity: 1 + Math.floor(Math.random() * 10),
        reason: isIn ? REASONS_IN[Math.floor(Math.random() * REASONS_IN.length)] : REASONS_OUT[Math.floor(Math.random() * REASONS_OUT.length)],
        date: new Date(day + Math.random() * 86400000).toISOString(), unitCost: prod.unitPrice * (0.9 + Math.random() * 0.2), note: "" });
    }
  }
  return m;
}

// ═══════════════════════════════════════════════════════════════════════════════
// CSV EXPORT
// ═══════════════════════════════════════════════════════════════════════════════
function exportCSV(rows, filename) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(";"), ...rows.map(r => headers.map(h => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(";"))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
}

// ═══════════════════════════════════════════════════════════════════════════════
// UI COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════
const Badge = ({ children, variant = "default" }) => {
  const styles = {
    default: { background: "rgba(255,255,255,0.06)", color: C.textMuted },
    danger: { background: C.dangerBg, color: C.danger }, success: { background: C.successBg, color: C.success },
    warn: { background: C.warnBg, color: C.warn }, info: { background: C.infoBg, color: C.info },
    accent: { background: C.accentGlow, color: C.accentLight },
  };
  return <span style={{ ...(styles[variant] || styles.default), fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 6, letterSpacing: 0.3, whiteSpace: "nowrap" }}>{children}</span>;
};

const Modal = ({ open, onClose, title, children, wide }) => {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }} />
      <div onClick={e => e.stopPropagation()} style={{
        position: "relative", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20,
        width: "100%", maxWidth: wide ? 600 : 480, maxHeight: "90vh", display: "flex", flexDirection: "column",
        boxShadow: "0 24px 80px rgba(0,0,0,0.6)"
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: `1px solid ${C.border}` }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: C.text, margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, borderRadius: 8, color: C.textFaint }}><X size={18} /></button>
        </div>
        <div style={{ padding: 20, overflowY: "auto", flex: 1 }}>{children}</div>
      </div>
    </div>
  );
};

const inputStyle = { width: "100%", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 12, padding: "10px 12px", color: C.text, fontSize: 13, outline: "none", transition: "border-color 0.2s", boxSizing: "border-box", fontFamily: "inherit" };
const labelStyle = { display: "block", fontSize: 11, fontWeight: 600, color: C.textFaint, marginBottom: 4, letterSpacing: 0.5, textTransform: "uppercase" };
const btnAccent = { background: `linear-gradient(135deg, ${C.accent}, ${C.accentLight})`, color: "#fff", fontWeight: 700, padding: "10px 18px", borderRadius: 12, fontSize: 13, border: "none", cursor: "pointer", transition: "all 0.2s", boxShadow: `0 2px 12px ${C.accentGlow}`, fontFamily: "inherit", display: "inline-flex", alignItems: "center", justifyContent: "center" };
const btnGhost = { background: "rgba(255,255,255,0.06)", color: C.textMuted, fontWeight: 600, padding: "10px 18px", borderRadius: 12, fontSize: 13, border: `1px solid ${C.border}`, cursor: "pointer", transition: "all 0.2s", fontFamily: "inherit", display: "inline-flex", alignItems: "center", justifyContent: "center" };

const Input = ({ label, ...props }) => (<div>{label && <label style={labelStyle}>{label}</label>}<input {...props} style={inputStyle} /></div>);
const Select = ({ label, value, onChange, options, placeholder }) => (<div>{label && <label style={labelStyle}>{label}</label>}<select value={value} onChange={e => onChange(e.target.value)} style={{ ...inputStyle, appearance: "none" }}>{placeholder && <option value="">{placeholder}</option>}{options.map(o => typeof o === "string" ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>);
const Textarea = ({ label, ...props }) => (<div>{label && <label style={labelStyle}>{label}</label>}<textarea {...props} style={{ ...inputStyle, minHeight: 60, resize: "vertical" }} /></div>);

// ═══════════════════════════════════════════════════════════════════════════════
// MONTHLY PASSWORD SYSTEM
// Password changes on the 1st of each month. Only MaisonMonroe knows the master key.
// ═══════════════════════════════════════════════════════════════════════════════
const MM_SECRET = "MMGVA03-PILOT";

function generateMonthlyCode(year, month) {
  // Deterministic hash from year + month + secret → 6-digit code
  const raw = `${MM_SECRET}-${year}-${month}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) - hash + raw.charCodeAt(i)) | 0;
  }
  // Second pass for better distribution
  const raw2 = `${month}-${MM_SECRET}-${year * 7}`;
  let hash2 = 0;
  for (let i = 0; i < raw2.length; i++) {
    hash2 = ((hash2 << 7) - hash2 + raw2.charCodeAt(i)) | 0;
  }
  const combined = Math.abs(hash * 31 + hash2);
  return String(combined).slice(-6).padStart(6, "0");
}

function getCurrentCode() {
  const now = new Date();
  return generateMonthlyCode(now.getFullYear(), now.getMonth() + 1);
}

function getCodeForDate(year, month) {
  return generateMonthlyCode(year, month);
}

// Master password for admin access (Mav only)
const MASTER_PASSWORD = "MaisonMonroe2024!";

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [view, setView] = useState("dashboard");
  const [products, setProducts] = useStore("mm_products", []);
  const [suppliers, setSuppliers] = useStore("mm_suppliers", []);
  const [movements, setMovements] = useStore("mm_movements", []);
  const [modal, setModal] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [businessName, setBusinessName] = useStore("mm_business_name", "");

  // ─── Lock System ─────────────────────────────────────────────────────
  // Unlocked state stored in sessionStorage (resets when browser closes)
  const [unlocked, setUnlocked] = useState(() => {
    try {
      const stored = sessionStorage.getItem("mm_unlocked");
      if (!stored) return false;
      const { code, ts } = JSON.parse(stored);
      // Valid only if the stored code matches current month's code
      return code === getCurrentCode();
    } catch { return false; }
  });

  const handleUnlock = (inputCode) => {
    const current = getCurrentCode();
    if (inputCode === current || inputCode === MASTER_PASSWORD) {
      setUnlocked(true);
      sessionStorage.setItem("mm_unlocked", JSON.stringify({ code: current, ts: Date.now() }));
      return true;
    }
    return false;
  };

  // ─── Lock Screen ─────────────────────────────────────────────────────
  const LockScreen = () => {
    const [code, setCode] = useState("");
    const [error, setError] = useState(false);
    const [shake, setShake] = useState(false);
    const now = new Date();
    const monthName = now.toLocaleDateString("fr-CH", { month: "long", year: "numeric" });

    const handleSubmit = () => {
      if (handleUnlock(code)) {
        setError(false);
      } else {
        setError(true);
        setShake(true);
        setTimeout(() => setShake(false), 500);
      }
    };

    return (
      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Outfit', sans-serif", padding: 20 }}>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <style>{`
          body { margin: 0; background: ${C.bg}; }
          @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-8px)} 40%,80%{transform:translateX(8px)} }
          @keyframes fadeIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
          @keyframes pulse { 0%,100%{opacity:0.3} 50%{opacity:0.6} }
        `}</style>

        <div style={{ width: "100%", maxWidth: 400, animation: "fadeIn 0.6s ease", display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
          {/* Decorative background glow */}
          <div style={{ position: "fixed", top: "30%", left: "50%", transform: "translate(-50%,-50%)", width: 300, height: 300, borderRadius: "50%", background: `radial-gradient(circle, ${C.accentGlow}, transparent 70%)`, pointerEvents: "none", animation: "pulse 4s ease infinite" }} />

          {/* Logo */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, position: "relative" }}>
            <Logo size={56} />
            <div style={{ textAlign: "center" }}>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: C.text, margin: 0, letterSpacing: -0.5 }}>StockPilot</h1>
              <p style={{ fontSize: 12, color: C.textFaint, margin: "4px 0 0", letterSpacing: 1, textTransform: "uppercase" }}>Accès sécurisé</p>
            </div>
          </div>

          {/* Lock card */}
          <div style={{
            width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20,
            padding: 28, position: "relative", boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
            animation: shake ? "shake 0.4s ease" : "none"
          }}>
            {/* Lock icon */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
              <div style={{ width: 52, height: 52, borderRadius: 16, background: error ? C.dangerBg : C.accentGlow, display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.3s" }}>
                <Shield size={24} color={error ? C.danger : C.accent} />
              </div>
            </div>

            <p style={{ textAlign: "center", fontSize: 13, color: C.textMuted, margin: "0 0 20px" }}>
              Entrez le code d'accès mensuel pour <strong style={{ color: C.text }}>{monthName}</strong>
            </p>

            {/* Code input */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <input
                type="password"
                value={code}
                onChange={e => { setCode(e.target.value); setError(false); }}
                onKeyDown={e => { if (e.key === "Enter") handleSubmit(); }}
                placeholder="Code à 6 chiffres"
                maxLength={24}
                style={{
                  ...inputStyle, textAlign: "center", fontSize: 22, fontWeight: 700,
                  letterSpacing: 8, padding: "16px 12px",
                  borderColor: error ? C.danger : C.border,
                }}
              />

              <button onClick={handleSubmit} style={{
                ...btnAccent, width: "100%", padding: "14px 0", fontSize: 14,
                opacity: code.length < 1 ? 0.4 : 1,
                cursor: code.length < 1 ? "not-allowed" : "pointer"
              }}>
                Déverrouiller
              </button>
            </div>

            {error && (
              <p style={{ textAlign: "center", fontSize: 12, color: C.danger, margin: "12px 0 0", fontWeight: 600 }}>
                Code incorrect. Contactez MaisonMonroe pour obtenir votre code.
              </p>
            )}
          </div>

          {/* Contact info */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <p style={{ fontSize: 11, color: C.textFaint, margin: 0 }}>Besoin de votre code d'accès ?</p>
            <div style={{ display: "flex", gap: 12 }}>
              <a href="tel:+41795982503" style={{ fontSize: 11, color: C.accentLight, textDecoration: "none", fontWeight: 600 }}>+41 79 598 25 03</a>
              <a href="mailto:maisonmonroe03@gmail.com" style={{ fontSize: 11, color: C.accentLight, textDecoration: "none", fontWeight: 600 }}>maisonmonroe03@gmail.com</a>
            </div>
          </div>

          {/* MaisonMonroe footer */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 8, opacity: 0.6 }}>
            <MaisonMonroeLogo size={100} />
          </div>
        </div>
      </div>
    );
  };

  // Show settings on first launch if no name set
  useEffect(() => { if (!businessName) setModal("settings"); }, []);

  const prodMap = useMemo(() => Object.fromEntries(products.map(p => [p.id, p])), [products]);
  const suppMap = useMemo(() => Object.fromEntries(suppliers.map(s => [s.id, s])), [suppliers]);
  const alerts = useMemo(() => products.filter(p => p.quantity <= p.minThreshold), [products]);

  // ─── CRUD ──────────────────────────────────────────────────────────────
  const addProduct = (p) => setProducts(prev => [...prev, { ...p, id: uid(), avgCost: parseFloat(p.unitPrice) || 0 }]);
  const updateProduct = (p) => setProducts(prev => prev.map(x => x.id === p.id ? p : x));
  const deleteProduct = (id) => { setProducts(prev => prev.filter(x => x.id !== id)); setMovements(prev => prev.filter(m => m.productId !== id)); };
  const addSupplier = (s) => setSuppliers(prev => [...prev, { ...s, id: uid() }]);
  const updateSupplier = (s) => setSuppliers(prev => prev.map(x => x.id === s.id ? s : x));
  const deleteSupplier = (id) => setSuppliers(prev => prev.filter(x => x.id !== id));

  // ─── Add Movement with Weighted Average Cost ──────────────────────────
  const addMovement = (m) => {
    const mov = { ...m, id: uid(), date: new Date().toISOString() };
    setMovements(prev => [mov, ...prev]);
    setProducts(prev => prev.map(p => {
      if (p.id !== m.productId) return p;
      if (m.type === "in") {
        // Weighted average cost: (oldQty * oldAvg + newQty * newCost) / (oldQty + newQty)
        const oldTotal = p.quantity * (p.avgCost || p.unitPrice);
        const newTotal = m.quantity * (m.unitCost || p.unitPrice);
        const newQty = p.quantity + m.quantity;
        const newAvg = newQty > 0 ? (oldTotal + newTotal) / newQty : p.avgCost || p.unitPrice;
        return { ...p, quantity: newQty, avgCost: Math.round(newAvg * 100) / 100 };
      } else {
        return { ...p, quantity: Math.max(0, p.quantity - m.quantity) };
      }
    }));
  };

  // ─── Navigation ────────────────────────────────────────────────────────
  const navItems = [
    { id: "dashboard", icon: BarChart3, label: "Tableau" },
    { id: "inventory", icon: Warehouse, label: "Stock" },
    { id: "movement", icon: ArrowLeftRight, label: "Saisie" },
    { id: "history", icon: History, label: "Journal" },
    { id: "suppliers", icon: Truck, label: "Fournisseurs" },
    { id: "settings", icon: Settings, label: "Réglages" },
    { id: "legal", icon: Shield, label: "Licence" },
  ];

  // ═════════════════════════════════════════════════════════════════════════
  // DASHBOARD
  // ═════════════════════════════════════════════════════════════════════════
  const Dashboard = () => {
    const totalValue = products.reduce((s, p) => s + p.quantity * (p.avgCost || p.unitPrice), 0);
    const totalValueSell = products.reduce((s, p) => s + p.quantity * p.unitPrice, 0);
    const todayMov = movements.filter(m => m.date.slice(0, 10) === new Date().toISOString().slice(0, 10));
    const todayIn = todayMov.filter(m => m.type === "in").reduce((s, m) => s + m.quantity, 0);
    const todayOut = todayMov.filter(m => m.type === "out").reduce((s, m) => s + m.quantity, 0);

    const last30 = useMemo(() => {
      const days = {};
      for (let i = 29; i >= 0; i--) { const d = new Date(Date.now() - i * 86400000); days[d.toISOString().slice(0, 10)] = { date: fmtShort(d), entrées: 0, sorties: 0 }; }
      movements.forEach(m => { const k = m.date.slice(0, 10); if (days[k]) { m.type === "in" ? days[k].entrées += m.quantity : days[k].sorties += m.quantity; } });
      return Object.values(days);
    }, [movements]);

    // Category breakdown for pie chart
    const catData = useMemo(() => {
      const map = {};
      products.forEach(p => { map[p.category] = (map[p.category] || 0) + p.quantity * (p.avgCost || p.unitPrice); });
      return Object.entries(map).map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 })).sort((a, b) => b.value - a.value);
    }, [products]);

    const suggestions = alerts.map(p => ({ ...p, supplier: suppMap[p.supplierId], qtyToOrder: Math.max(p.minThreshold * 2 - p.quantity, 1) }));

    const KpiCard = ({ icon: Icon, label, value, sub, color, bg }) => (
      <div style={{ background: bg, border: `1px solid ${C.border}`, borderRadius: 16, padding: "16px 18px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -8, right: -8, width: 64, height: 64, borderRadius: "50%", background: color, opacity: 0.05 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={14} color={color} /></div>
          <span style={{ fontSize: 11, color: C.textFaint, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase" }}>{label}</span>
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, color, fontVariantNumeric: "tabular-nums" }}>{value}</div>
        {sub && <div style={{ fontSize: 10, color: C.textFaint, marginTop: 2 }}>{sub}</div>}
      </div>
    );

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Logo size={36} />
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0 }}>StockPilot</h1>
              <p style={{ fontSize: 12, color: C.textFaint, margin: 0 }}>{businessName || "Gestion de stock intelligente"}</p>
            </div>
          </div>
          <MaisonMonroeBadge />
        </div>

        {/* KPIs */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
          <KpiCard icon={DollarSign} label="Valeur stock" value={fmt(totalValue)} sub={`Revente: ${fmt(totalValueSell)}`} color={C.success} bg={C.card} />
          <KpiCard icon={Layers} label="Produits" value={products.length} sub={`${CATEGORIES.length} catégories`} color={C.info} bg={C.card} />
          <KpiCard icon={AlertTriangle} label="Alertes" value={alerts.length} sub={alerts.length > 0 ? "Action requise" : "Tout OK"} color={alerts.length ? C.danger : C.textFaint} bg={alerts.length ? C.dangerBg : C.card} />
          <KpiCard icon={ArrowLeftRight} label="Aujourd'hui" value={`+${todayIn} / -${todayOut}`} sub={`${todayMov.length} mouvements`} color={C.accent} bg={C.card} />
        </div>

        {/* Charts row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {/* Area chart */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 18, gridColumn: catData.length > 0 ? "1" : "1 / -1" }}>
            <h3 style={{ fontSize: 12, fontWeight: 700, color: C.textFaint, margin: "0 0 14px", letterSpacing: 0.5, textTransform: "uppercase" }}>Flux — 30 jours</h3>
            <ResponsiveContainer width="100%" height={170}>
              <AreaChart data={last30}>
                <defs>
                  <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.success} stopOpacity={0.3}/><stop offset="100%" stopColor={C.success} stopOpacity={0}/></linearGradient>
                  <linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.danger} stopOpacity={0.3}/><stop offset="100%" stopColor={C.danger} stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fill: C.textFaint, fontSize: 9 }} interval={6} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: C.textFaint, fontSize: 9 }} width={24} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, color: C.text, fontSize: 12 }} />
                <Area type="monotone" dataKey="entrées" stroke={C.success} fill="url(#gIn)" strokeWidth={2} />
                <Area type="monotone" dataKey="sorties" stroke={C.danger} fill="url(#gOut)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 6 }}>
              <span style={{ fontSize: 11, color: C.success, display: "flex", alignItems: "center", gap: 4 }}><CircleDot size={8} /> Entrées</span>
              <span style={{ fontSize: 11, color: C.danger, display: "flex", alignItems: "center", gap: 4 }}><CircleDot size={8} /> Sorties</span>
            </div>
          </div>

          {/* Pie chart — value per category */}
          {catData.length > 0 && (
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 18 }}>
              <h3 style={{ fontSize: 12, fontWeight: 700, color: C.textFaint, margin: "0 0 8px", letterSpacing: 0.5, textTransform: "uppercase" }}>Valeur par catégorie</h3>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={catData} dataKey="value" cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={2}>
                    {catData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, color: "#fff", fontSize: 11 }} itemStyle={{ color: "#fff" }} labelStyle={{ color: "#fff" }} formatter={(v) => fmt(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                {catData.map((c, i) => <span key={c.name} style={{ fontSize: 10, color: PIE_COLORS[i % PIE_COLORS.length], display: "flex", alignItems: "center", gap: 3 }}><CircleDot size={7} />{c.name}</span>)}
              </div>
            </div>
          )}
        </div>

        {/* Alerts + Order suggestions */}
        {suggestions.length > 0 && (
          <div style={{ background: C.dangerBg, border: `1px solid rgba(199,95,95,0.2)`, borderRadius: 16, padding: 16 }}>
            <h3 style={{ fontSize: 12, fontWeight: 700, color: C.danger, margin: "0 0 10px", display: "flex", alignItems: "center", gap: 6 }}><AlertTriangle size={14} /> Produits sous le seuil — Suggestions de commande</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {suggestions.map(p => (
                <div key={p.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(199,95,95,0.08)", borderRadius: 10, padding: "8px 12px", flexWrap: "wrap", gap: 4 }}>
                  <div>
                    <span style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>{p.name}</span>
                    <span style={{ color: C.danger, fontSize: 11, marginLeft: 8, fontWeight: 600 }}>{p.quantity}/{p.minThreshold} {p.unit}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 11, color: C.textFaint }}>Commander ~{p.qtyToOrder} {p.unit}</span>
                    <span style={{ fontSize: 11, color: C.warn }}>~{fmt(p.qtyToOrder * p.unitPrice)}</span>
                    {p.supplier && <Badge variant="accent">{p.supplier.name} ({p.supplier.deliveryDays}j)</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // ═════════════════════════════════════════════════════════════════════════
  // INVENTORY
  // ═════════════════════════════════════════════════════════════════════════
  const Inventory = () => {
    const [search, setSearch] = useState(""); const [catFilter, setCatFilter] = useState(""); const [sortBy, setSortBy] = useState("name");

    const filtered = useMemo(() => {
      let list = products;
      if (search) { const q = search.toLowerCase(); list = list.filter(p => p.name.toLowerCase().includes(q) || p.barcode?.includes(q)); }
      if (catFilter) list = list.filter(p => p.category === catFilter);
      return [...list].sort((a, b) => sortBy === "quantity" ? a.quantity - b.quantity : sortBy === "value" ? (b.quantity * b.unitPrice) - (a.quantity * a.unitPrice) : a.name.localeCompare(b.name));
    }, [products, search, catFilter, sortBy]);

    const handleExport = () => {
      exportCSV(filtered.map(p => ({
        Établissement: businessName, Nom: p.name, Catégorie: p.category, Quantité: p.quantity, Unité: p.unit,
        "Seuil min": p.minThreshold, "Prix unit.": p.unitPrice, "Coût moyen pondéré": p.avgCost || "",
        Valeur: (p.quantity * p.unitPrice).toFixed(2), "Valeur coût": (p.quantity * (p.avgCost || p.unitPrice)).toFixed(2),
        Fournisseur: suppMap[p.supplierId]?.name || "", "Code-barres": p.barcode || ""
      })), `inventaire-${(businessName || "stock").replace(/\s+/g, "-").toLowerCase()}.csv`);
    };

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0 }}>Inventaire</h1>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={handleExport} style={btnGhost}><Download size={13} style={{ marginRight: 4 }} />CSV</button>
            <button onClick={() => { setEditItem(null); setModal("product"); }} style={btnAccent}><Plus size={13} style={{ marginRight: 4 }} />Produit</button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
            <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.textFaint }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher par nom ou code-barres..." style={{ ...inputStyle, paddingLeft: 34 }} />
          </div>
          <select value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ ...inputStyle, width: "auto", minWidth: 130, appearance: "none" }}>
            <option value="">Toutes catégories</option>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ ...inputStyle, width: "auto", minWidth: 110, appearance: "none" }}>
            <option value="name">Nom</option><option value="quantity">Quantité</option><option value="value">Valeur</option>
          </select>
        </div>

        <div style={{ fontSize: 11, color: C.textFaint }}>{filtered.length} produit{filtered.length > 1 ? "s" : ""} — Valeur totale : {fmt(filtered.reduce((s, p) => s + p.quantity * (p.avgCost || p.unitPrice), 0))}</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {filtered.map(p => {
            const isAlert = p.quantity <= p.minThreshold;
            const pct = p.minThreshold > 0 ? Math.min(100, (p.quantity / (p.minThreshold * 2)) * 100) : 100;
            const barColor = isAlert ? C.danger : pct > 70 ? C.success : C.warn;
            return (
              <div key={p.id} style={{ background: isAlert ? C.dangerBg : C.card, border: `1px solid ${isAlert ? "rgba(199,95,95,0.2)" : C.border}`, borderRadius: 14, padding: "12px 14px" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ color: C.text, fontWeight: 700, fontSize: 14 }}>{p.name}</span>
                      <Badge variant={isAlert ? "danger" : "default"}>{p.category}</Badge>
                      {isAlert && <Badge variant="danger">Sous seuil</Badge>}
                      {p.barcode && <Badge variant="info">{p.barcode}</Badge>}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, fontSize: 12, color: C.textMuted, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }}>{p.quantity} {p.unit}</span>
                      <span>min {p.minThreshold}</span>
                      <span>PV {fmt(p.unitPrice)}/{p.unit}</span>
                      {p.avgCost && <span style={{ color: C.warn }}>CMP {fmt(p.avgCost)}</span>}
                      <span style={{ fontWeight: 700, color: C.accentLight }}>{fmt(p.quantity * p.unitPrice)}</span>
                      {suppMap[p.supplierId] && <span style={{ color: C.info }}>{suppMap[p.supplierId].name}</span>}
                    </div>
                    <div style={{ marginTop: 8, height: 4, background: "rgba(255,255,255,0.05)", borderRadius: 4, overflow: "hidden", maxWidth: 180 }}>
                      <div style={{ height: "100%", borderRadius: 4, width: `${pct}%`, background: barColor, transition: "width 0.5s ease" }} />
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 2, flexShrink: 0 }}>
                    {[
                      { icon: ArrowLeftRight, color: C.accentLight, action: () => { setEditItem(p); setModal("quickMove"); } },
                      { icon: Edit2, color: C.info, action: () => { setEditItem(p); setModal("product"); } },
                      { icon: Trash2, color: C.danger, action: () => { if (confirm(`Supprimer "${p.name}" ?`)) deleteProduct(p.id); } },
                    ].map((b, i) => (
                      <button key={i} onClick={b.action} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: 8, color: C.textFaint }}><b.icon size={15} /></button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <div style={{ textAlign: "center", padding: 48, color: C.textFaint }}>Aucun produit trouvé.</div>}
        </div>
      </div>
    );
  };

  // ═════════════════════════════════════════════════════════════════════════
  // MOVEMENT — with Barcode Scanner
  // ═════════════════════════════════════════════════════════════════════════
  const MovementView = () => {
    const [type, setType] = useState("in");
    const [productId, setProductId] = useState("");
    const [quantity, setQuantity] = useState("");
    const [reason, setReason] = useState("");
    const [unitCost, setUnitCost] = useState("");
    const [note, setNote] = useState("");
    const [scanMode, setScanMode] = useState(false);
    const [scanStatus, setScanStatus] = useState("");
    const videoRef = useRef(null);
    const streamRef = useRef(null);

    const reasons = type === "in" ? REASONS_IN : REASONS_OUT;
    const prod = prodMap[productId];

    const handleSubmit = () => {
      if (!productId || !quantity || !reason) return;
      const cost = type === "in" && unitCost ? parseFloat(unitCost) : (prod?.unitPrice || 0);
      addMovement({ productId, type, quantity: parseFloat(quantity), reason, unitCost: cost, note });
      setQuantity(""); setReason(""); setProductId(""); setUnitCost(""); setNote("");
    };

    // Barcode scanner via camera
    const startScan = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setScanMode(true);
        setScanStatus("Présentez le code-barres devant la caméra");
      } catch { setScanStatus("Impossible d'accéder à la caméra"); }
    };
    const stopScan = () => { streamRef.current?.getTracks().forEach(t => t.stop()); setScanMode(false); setScanStatus(""); };

    // Manual barcode input fallback
    const [barcodeInput, setBarcodeInput] = useState("");
    const lookupBarcode = (code) => {
      const found = products.find(p => p.barcode === code);
      if (found) { setProductId(found.id); setScanStatus(`Trouvé : ${found.name}`); }
      else { setScanStatus(`Aucun produit avec le code ${code}`); }
    };

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0 }}>Nouveau mouvement</h1>

        {/* Type toggle */}
        <div style={{ display: "flex", background: C.card, borderRadius: 14, padding: 3, gap: 3, border: `1px solid ${C.border}` }}>
          {[{ t: "in", label: "Entrée", Icon: TrendingUp, col: C.success, bg: C.successBg },
            { t: "out", label: "Sortie", Icon: TrendingDown, col: C.danger, bg: C.dangerBg }].map(b => (
            <button key={b.t} onClick={() => setType(b.t)} style={{
              flex: 1, padding: "12px 0", borderRadius: 12, fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: "inherit",
              background: type === b.t ? b.bg : "transparent", color: type === b.t ? b.col : C.textFaint,
            }}><b.Icon size={16} /> {b.label}</button>
          ))}
        </div>

        {/* Barcode Scanner */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 14 }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
            <button onClick={scanMode ? stopScan : startScan} style={{ ...btnGhost, flex: "none", display: "flex", alignItems: "center", gap: 6 }}>
              {scanMode ? <CameraOff size={14} /> : <Camera size={14} />}{scanMode ? "Arrêter" : "Scanner"}
            </button>
            <div style={{ display: "flex", flex: 1, gap: 4 }}>
              <input value={barcodeInput} onChange={e => setBarcodeInput(e.target.value)} placeholder="Entrer un code-barres..."
                style={{ ...inputStyle, flex: 1 }} onKeyDown={e => { if (e.key === "Enter" && barcodeInput) { lookupBarcode(barcodeInput); setBarcodeInput(""); }}} />
              <button onClick={() => { if (barcodeInput) { lookupBarcode(barcodeInput); setBarcodeInput(""); }}} style={{ ...btnGhost, padding: "8px 12px" }}><ScanLine size={14} /></button>
            </div>
          </div>
          {scanMode && (
            <div style={{ borderRadius: 12, overflow: "hidden", border: `1px solid ${C.border}`, marginBottom: 8 }}>
              <video ref={videoRef} autoPlay playsInline style={{ width: "100%", height: 160, objectFit: "cover", background: "#000" }} />
            </div>
          )}
          {scanStatus && <div style={{ fontSize: 11, color: scanStatus.includes("Trouvé") ? C.success : C.warn, padding: "4px 0" }}>{scanStatus}</div>}
        </div>

        {/* Form */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
          <Select label="Produit" value={productId} onChange={setProductId} placeholder="Sélectionner..."
            options={products.map(p => ({ value: p.id, label: `${p.name} (${p.quantity} ${p.unit})` }))} />

          {prod && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", background: "rgba(255,255,255,0.03)", borderRadius: 10, flexWrap: "wrap" }}>
              <Warehouse size={13} color={C.textFaint} />
              <span style={{ fontSize: 12, color: C.textMuted }}>Stock : <strong style={{ color: C.text }}>{prod.quantity} {prod.unit}</strong></span>
              {prod.avgCost && <span style={{ fontSize: 11, color: C.warn }}>CMP : {fmt(prod.avgCost)}</span>}
              {prod.quantity <= prod.minThreshold && <Badge variant="danger">Sous seuil</Badge>}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: type === "in" ? "1fr 1fr" : "1fr", gap: 10 }}>
            <Input label="Quantité" type="number" min="0" step="0.1" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder={`En ${prod?.unit || "unité"}`} />
            {type === "in" && <Input label="Coût unitaire (CHF)" type="number" min="0" step="0.01" value={unitCost} onChange={e => setUnitCost(e.target.value)} placeholder={prod ? `Défaut: ${prod.unitPrice}` : "Prix d'achat"} />}
          </div>

          <Select label="Raison" value={reason} onChange={setReason} placeholder="Motif du mouvement" options={reasons} />
          <Textarea label="Note (optionnel)" value={note} onChange={e => setNote(e.target.value)} placeholder="Référence livraison, commentaire..." />

          <button onClick={handleSubmit} disabled={!productId || !quantity || !reason}
            style={{
              ...btnAccent, width: "100%", padding: "14px 0", opacity: (!productId || !quantity || !reason) ? 0.3 : 1,
              background: type === "in" ? `linear-gradient(135deg, ${C.success}, #82b58d)` : `linear-gradient(135deg, ${C.danger}, #d47a7a)`,
              color: "#fff", cursor: (!productId || !quantity || !reason) ? "not-allowed" : "pointer"
            }}>
            {type === "in" ? "Enregistrer l'entrée" : "Enregistrer la sortie"}
          </button>
        </div>

        {/* Recent */}
        <div>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: C.textFaint, margin: "0 0 8px", textTransform: "uppercase", letterSpacing: 0.5 }}>Derniers mouvements</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {movements.slice(0, 8).map(m => {
              const p = prodMap[m.productId]; const isIn = m.type === "in";
              return (
                <div key={m.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: "8px 12px", fontSize: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {isIn ? <TrendingUp size={12} color={C.success} /> : <TrendingDown size={12} color={C.danger} />}
                    <span style={{ color: C.text }}>{p?.name || "?"}</span>
                    {m.note && <Info size={10} color={C.textFaint} title={m.note} />}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, color: C.textFaint }}>
                    <span style={{ fontWeight: 700, color: isIn ? C.success : C.danger }}>{isIn ? "+" : "-"}{m.quantity}</span>
                    <span>{m.reason}</span>
                    <span style={{ fontSize: 10 }}>{fmtDate(m.date)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // ═════════════════════════════════════════════════════════════════════════
  // HISTORY
  // ═════════════════════════════════════════════════════════════════════════
  const HistoryView = () => {
    const [search, setSearch] = useState(""); const [typeFilter, setTypeFilter] = useState("");
    const [dateFrom, setDateFrom] = useState(""); const [dateTo, setDateTo] = useState("");

    const filtered = useMemo(() => {
      let list = movements;
      if (search) { const q = search.toLowerCase(); list = list.filter(m => prodMap[m.productId]?.name.toLowerCase().includes(q) || m.note?.toLowerCase().includes(q)); }
      if (typeFilter) list = list.filter(m => m.type === typeFilter);
      if (dateFrom) list = list.filter(m => m.date >= dateFrom);
      if (dateTo) list = list.filter(m => m.date.slice(0, 10) <= dateTo);
      return list.sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [movements, search, typeFilter, dateFrom, dateTo, prodMap]);

    const totalCostIn = filtered.filter(m => m.type === "in").reduce((s, m) => s + m.quantity * (m.unitCost || 0), 0);
    const totalCostOut = filtered.filter(m => m.type === "out").reduce((s, m) => s + m.quantity * (prodMap[m.productId]?.unitPrice || 0), 0);

    const handleExport = () => {
      exportCSV(filtered.map(m => ({
        Établissement: businessName, Date: fmtDate(m.date), Produit: prodMap[m.productId]?.name || "?",
        Type: m.type === "in" ? "Entrée" : "Sortie", Quantité: m.quantity,
        "Coût unit.": m.unitCost?.toFixed(2) || "", "Valeur": (m.quantity * (m.unitCost || 0)).toFixed(2),
        Raison: m.reason, Note: m.note || ""
      })), `historique-${(businessName || "stock").replace(/\s+/g, "-").toLowerCase()}.csv`);
    };

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0 }}>Journal</h1>
          <button onClick={handleExport} style={btnGhost}><Download size={13} style={{ marginRight: 4 }} />CSV</button>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 160 }}>
            <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.textFaint }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..." style={{ ...inputStyle, paddingLeft: 34 }} />
          </div>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={{ ...inputStyle, width: "auto", minWidth: 100, appearance: "none" }}>
            <option value="">Tout</option><option value="in">Entrées</option><option value="out">Sorties</option>
          </select>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ ...inputStyle, width: "auto" }} />
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ ...inputStyle, width: "auto" }} />
        </div>

        <div style={{ display: "flex", gap: 12, fontSize: 11, color: C.textFaint, flexWrap: "wrap" }}>
          <span>{filtered.length} mouvement{filtered.length > 1 ? "s" : ""}</span>
          <span style={{ color: C.success }}>Entrées : {fmt(totalCostIn)}</span>
          <span style={{ color: C.danger }}>Sorties : ~{fmt(totalCostOut)}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {filtered.slice(0, 100).map(m => {
            const p = prodMap[m.productId]; const isIn = m.type === "in";
            return (
              <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "10px 14px" }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: isIn ? C.successBg : C.dangerBg }}>
                  {isIn ? <TrendingUp size={14} color={C.success} /> : <TrendingDown size={14} color={C.danger} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: C.text, fontWeight: 600, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p?.name || "Supprimé"}</div>
                  <div style={{ fontSize: 11, color: C.textFaint }}>{m.reason}{m.note ? ` — ${m.note}` : ""}</div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums", fontSize: 13, color: isIn ? C.success : C.danger }}>{isIn ? "+" : "-"}{m.quantity} {p?.unit || ""}</div>
                  <div style={{ fontSize: 10, color: C.textFaint }}>{m.unitCost ? fmt(m.unitCost) + "/u" : ""} — {fmtDate(m.date)}</div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <div style={{ textAlign: "center", padding: 48, color: C.textFaint }}>Aucun mouvement.</div>}
        </div>
      </div>
    );
  };

  // ═════════════════════════════════════════════════════════════════════════
  // SUPPLIERS
  // ═════════════════════════════════════════════════════════════════════════
  const SuppliersView = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0 }}>Fournisseurs</h1>
        <button onClick={() => { setEditItem(null); setModal("supplier"); }} style={btnAccent}><Plus size={13} style={{ marginRight: 4 }} />Ajouter</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {suppliers.map(s => {
          const prods = products.filter(p => p.supplierId === s.id);
          const totalVal = prods.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
          return (
            <div key={s.id} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 16 }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: C.accentGlow, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Truck size={16} color={C.accent} />
                    </div>
                    <div>
                      <span style={{ color: C.text, fontWeight: 700, fontSize: 14 }}>{s.name}</span>
                      <span style={{ marginLeft: 6 }}><Badge variant="info">{prods.length} produit{prods.length > 1 ? "s" : ""}</Badge></span>
                      <span style={{ marginLeft: 4 }}><Badge variant="accent">{fmt(totalVal)}</Badge></span>
                    </div>
                  </div>
                  <div style={{ marginTop: 8, fontSize: 12, color: C.textMuted, display: "flex", flexDirection: "column", gap: 2, paddingLeft: 44 }}>
                    <span>Contact : {s.contact}</span>
                    <span>{s.email} — {s.phone}</span>
                    <span>Délai de livraison : {s.deliveryDays} jour{s.deliveryDays > 1 ? "s" : ""}</span>
                  </div>
                  {/* Products linked */}
                  {prods.length > 0 && (
                    <div style={{ marginTop: 8, paddingLeft: 44, display: "flex", flexWrap: "wrap", gap: 4 }}>
                      {prods.map(p => <Badge key={p.id} variant={p.quantity <= p.minThreshold ? "danger" : "default"}>{p.name} ({p.quantity})</Badge>)}
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", gap: 2 }}>
                  <button onClick={() => { setEditItem(s); setModal("supplier"); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: 8, color: C.textFaint }}><Edit2 size={15} /></button>
                  <button onClick={() => { if (confirm(`Supprimer "${s.name}" ?`)) deleteSupplier(s.id); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: 8, color: C.textFaint }}><Trash2 size={15} /></button>
                </div>
              </div>
            </div>
          );
        })}
        {suppliers.length === 0 && <div style={{ textAlign: "center", padding: 48, color: C.textFaint }}>Aucun fournisseur.</div>}
      </div>
    </div>
  );

  // ═════════════════════════════════════════════════════════════════════════
  // MODALS
  // ═════════════════════════════════════════════════════════════════════════

  // ─── Product Modal ─────────────────────────────────────────────────────
  const ProductModal = () => {
    const isEdit = !!editItem?.id && !!prodMap[editItem.id];
    const [form, setForm] = useState(isEdit ? editItem : { name: "", category: "Frais", quantity: 0, unit: "unité", minThreshold: 5, unitPrice: 0, avgCost: 0, supplierId: "", barcode: "" });
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const handleSave = () => {
      if (!form.name) return;
      const data = { ...form, quantity: parseFloat(form.quantity) || 0, minThreshold: parseFloat(form.minThreshold) || 0, unitPrice: parseFloat(form.unitPrice) || 0, avgCost: parseFloat(form.avgCost) || parseFloat(form.unitPrice) || 0 };
      isEdit ? updateProduct(data) : addProduct(data); setModal(null);
    };
    return (
      <Modal open title={isEdit ? "Modifier le produit" : "Nouveau produit"} onClose={() => setModal(null)}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Input label="Nom du produit" value={form.name} onChange={e => set("name", e.target.value)} placeholder="Ex: Filet de poulet" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Select label="Catégorie" value={form.category} onChange={v => set("category", v)} options={CATEGORIES} />
            <Select label="Unité" value={form.unit} onChange={v => set("unit", v)} options={UNITS} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <Input label="Quantité" type="number" min="0" step="0.1" value={form.quantity} onChange={e => set("quantity", e.target.value)} />
            <Input label="Seuil min" type="number" min="0" value={form.minThreshold} onChange={e => set("minThreshold", e.target.value)} />
            <Input label="Prix vente (CHF)" type="number" min="0" step="0.01" value={form.unitPrice} onChange={e => set("unitPrice", e.target.value)} />
          </div>
          <Input label="Code-barres (EAN)" value={form.barcode || ""} onChange={e => set("barcode", e.target.value)} placeholder="Ex: 7610000000001" />
          <Select label="Fournisseur" value={form.supplierId} onChange={v => set("supplierId", v)} placeholder="Aucun" options={suppliers.map(s => ({ value: s.id, label: s.name }))} />
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button onClick={() => setModal(null)} style={{ ...btnGhost, flex: 1 }}>Annuler</button>
            <button onClick={handleSave} style={{ ...btnAccent, flex: 1 }}>{isEdit ? "Enregistrer" : "Ajouter"}</button>
          </div>
        </div>
      </Modal>
    );
  };

  // ─── Supplier Modal ────────────────────────────────────────────────────
  const SupplierModal = () => {
    const isEdit = !!editItem?.id && !!suppMap[editItem.id];
    const [form, setForm] = useState(isEdit ? editItem : { name: "", contact: "", email: "", phone: "", deliveryDays: 2 });
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const handleSave = () => {
      if (!form.name) return;
      isEdit ? updateSupplier({ ...form, deliveryDays: parseInt(form.deliveryDays) || 0 }) : addSupplier({ ...form, deliveryDays: parseInt(form.deliveryDays) || 0 }); setModal(null);
    };
    return (
      <Modal open title={isEdit ? "Modifier le fournisseur" : "Nouveau fournisseur"} onClose={() => setModal(null)}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Input label="Nom" value={form.name} onChange={e => set("name", e.target.value)} placeholder="Ex: Aligro" />
          <Input label="Contact" value={form.contact} onChange={e => set("contact", e.target.value)} placeholder="Nom du contact" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Input label="Email" type="email" value={form.email} onChange={e => set("email", e.target.value)} />
            <Input label="Téléphone" value={form.phone} onChange={e => set("phone", e.target.value)} />
          </div>
          <Input label="Délai livraison (jours)" type="number" min="0" value={form.deliveryDays} onChange={e => set("deliveryDays", e.target.value)} />
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button onClick={() => setModal(null)} style={{ ...btnGhost, flex: 1 }}>Annuler</button>
            <button onClick={handleSave} style={{ ...btnAccent, flex: 1 }}>{isEdit ? "Enregistrer" : "Ajouter"}</button>
          </div>
        </div>
      </Modal>
    );
  };

  // ─── Quick Move Modal ──────────────────────────────────────────────────
  // ═════════════════════════════════════════════════════════════════════════
  // SETTINGS
  // ═════════════════════════════════════════════════════════════════════════
  // ═════════════════════════════════════════════════════════════════════════
  // ADMIN CODE PANEL (Mav only — hidden behind master password)
  // ═════════════════════════════════════════════════════════════════════════
  const AdminCodePanel = () => {
    const [masterInput, setMasterInput] = useState("");
    const [adminUnlocked, setAdminUnlocked] = useState(false);

    const handleAdminUnlock = () => {
      if (masterInput === MASTER_PASSWORD) { setAdminUnlocked(true); }
    };

    // Generate codes for current + next 11 months
    const codes = useMemo(() => {
      const list = [];
      const now = new Date();
      for (let i = 0; i < 12; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
        const y = d.getFullYear(); const m = d.getMonth() + 1;
        const label = d.toLocaleDateString("fr-CH", { month: "long", year: "numeric" });
        const isCurrent = i === 0;
        list.push({ label, code: getCodeForDate(y, m), isCurrent });
      }
      return list;
    }, []);

    if (!adminUnlocked) {
      return (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: "0 0 4px" }}>Administration MaisonMonroe</h3>
          <p style={{ fontSize: 12, color: C.textFaint, margin: "0 0 12px" }}>Accès réservé — Entrez le mot de passe administrateur.</p>
          <div style={{ display: "flex", gap: 8 }}>
            <input type="password" value={masterInput} onChange={e => setMasterInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") handleAdminUnlock(); }}
              placeholder="Mot de passe admin" style={{ ...inputStyle, flex: 1 }} />
            <button onClick={handleAdminUnlock} style={btnAccent}>Accéder</button>
          </div>
        </div>
      );
    }

    return (
      <div style={{ background: `linear-gradient(135deg, ${C.card}, rgba(200,121,65,0.06))`, border: `1px solid ${C.accent}30`, borderRadius: 16, padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: C.accentGlow, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={14} color={C.accent} />
          </div>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: 0 }}>Codes d'accès mensuels</h3>
            <p style={{ fontSize: 11, color: C.textFaint, margin: 0 }}>Communiquez le code du mois en cours au client après réception du paiement.</p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
          {codes.map((c, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "10px 14px", borderRadius: 10, gap: 8,
              background: c.isCurrent ? C.accentGlow : "rgba(255,255,255,0.03)",
              border: `1px solid ${c.isCurrent ? C.accent + "40" : C.border}`
            }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: c.isCurrent ? C.text : C.textMuted, textTransform: "capitalize" }}>{c.label}</div>
                {c.isCurrent && <div style={{ fontSize: 9, color: C.accent, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>Mois en cours</div>}
              </div>
              <div style={{
                fontSize: 16, fontWeight: 800, fontVariantNumeric: "tabular-nums", letterSpacing: 3,
                color: c.isCurrent ? C.accent : C.text, fontFamily: "monospace",
                padding: "4px 10px", background: c.isCurrent ? "rgba(200,121,65,0.1)" : "rgba(255,255,255,0.04)",
                borderRadius: 8
              }}>
                {c.code}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 14, padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: 10, border: `1px solid ${C.border}` }}>
          <p style={{ fontSize: 11, color: C.textFaint, margin: 0, lineHeight: 1.6 }}>
            Le code change automatiquement le <strong style={{ color: C.text }}>1er de chaque mois</strong>. Si le client ne paie pas, ne communiquez pas le nouveau code — l'accès sera bloqué automatiquement à la prochaine ouverture du navigateur.
          </p>
        </div>

        <button onClick={() => setAdminUnlocked(false)} style={{ ...btnGhost, marginTop: 10, fontSize: 11, padding: "6px 12px" }}>Fermer l'accès admin</button>
      </div>
    );
  };

  const SettingsView = () => {
    const [name, setName] = useState(businessName);
    const [saved, setSaved] = useState(false);
    const handleSave = () => { setBusinessName(name); setSaved(true); setTimeout(() => setSaved(false), 2000); };
    const handleReset = () => {
      if (confirm("Réinitialiser toutes les données ? Cette action est irréversible.")) {
        localStorage.removeItem("mm_products"); localStorage.removeItem("mm_suppliers");
        localStorage.removeItem("mm_movements"); localStorage.removeItem("mm_business_name");
        window.location.reload();
      }
    };
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0 }}>Réglages</h1>

        {/* Business Name */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: "0 0 4px" }}>Nom de l'établissement</h3>
          <p style={{ fontSize: 12, color: C.textFaint, margin: "0 0 12px" }}>Ce nom apparaît dans le tableau de bord et les exports CSV.</p>
          <div style={{ display: "flex", gap: 8 }}>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Restaurant Le Jardin, Épicerie du Lac..." style={{ ...inputStyle, flex: 1 }} />
            <button onClick={handleSave} style={btnAccent}>{saved ? "Enregistré" : "Enregistrer"}</button>
          </div>
          {saved && <div style={{ fontSize: 11, color: C.success, marginTop: 6 }}>Nom mis à jour avec succès.</div>}
        </div>

        {/* Stats */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: "0 0 12px" }}>Données en mémoire</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            {[
              { label: "Produits", value: products.length, color: C.info },
              { label: "Fournisseurs", value: suppliers.length, color: C.accent },
              { label: "Mouvements", value: movements.length, color: C.success },
            ].map(s => (
              <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "12px 14px", textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 11, color: C.textFaint, marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Export all */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: "0 0 4px" }}>Exports</h3>
          <p style={{ fontSize: 12, color: C.textFaint, margin: "0 0 12px" }}>Télécharger toutes les données en CSV.</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button onClick={() => exportCSV(products.map(p => ({ Établissement: businessName, Nom: p.name, Catégorie: p.category, Quantité: p.quantity, Unité: p.unit, "Seuil min": p.minThreshold, "Prix unit.": p.unitPrice, "CMP": p.avgCost || "", Valeur: (p.quantity * p.unitPrice).toFixed(2), Fournisseur: suppMap[p.supplierId]?.name || "", "Code-barres": p.barcode || "" })), `inventaire-${(businessName || "stock").replace(/\s+/g, "-").toLowerCase()}.csv`)} style={btnGhost}>
              <Download size={13} style={{ marginRight: 4 }} />Inventaire
            </button>
            <button onClick={() => exportCSV(movements.map(m => ({ Établissement: businessName, Date: fmtDate(m.date), Produit: prodMap[m.productId]?.name || "?", Type: m.type === "in" ? "Entrée" : "Sortie", Quantité: m.quantity, "Coût unit.": m.unitCost?.toFixed(2) || "", Raison: m.reason, Note: m.note || "" })), `historique-${(businessName || "stock").replace(/\s+/g, "-").toLowerCase()}.csv`)} style={btnGhost}>
              <Download size={13} style={{ marginRight: 4 }} />Historique
            </button>
            <button onClick={() => exportCSV(suppliers.map(s => ({ Établissement: businessName, Nom: s.name, Contact: s.contact, Email: s.email, Téléphone: s.phone, "Délai (jours)": s.deliveryDays, "Nb produits": products.filter(p => p.supplierId === s.id).length })), `fournisseurs-${(businessName || "stock").replace(/\s+/g, "-").toLowerCase()}.csv`)} style={btnGhost}>
              <Download size={13} style={{ marginRight: 4 }} />Fournisseurs
            </button>
          </div>
        </div>

        {/* Contact Support */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: C.accentGlow, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <MMMonogram />
            </div>
            <div>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: 0 }}>Support MaisonMonroe</h3>
              <p style={{ fontSize: 11, color: C.textFaint, margin: 0 }}>Un problème, une question ou une demande de personnalisation ?</p>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingLeft: 46 }}>
            <a href="tel:+41795982503" style={{ display: "flex", alignItems: "center", gap: 8, color: C.text, textDecoration: "none", fontSize: 13, fontWeight: 600, padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: 10, border: `1px solid ${C.border}`, transition: "background 0.2s" }}>
              <span style={{ fontSize: 12, color: C.accentLight }}>Tél</span>
              <span>+41 79 598 25 03</span>
            </a>
            <a href="mailto:maisonmonroe03@gmail.com" style={{ display: "flex", alignItems: "center", gap: 8, color: C.text, textDecoration: "none", fontSize: 13, fontWeight: 600, padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: 10, border: `1px solid ${C.border}`, transition: "background 0.2s" }}>
              <span style={{ fontSize: 12, color: C.accentLight }}>Mail</span>
              <span>maisonmonroe03@gmail.com</span>
            </a>
          </div>
        </div>

        {/* Admin — Code Generator (hidden behind master password) */}
        <AdminCodePanel />

        {/* Danger zone */}
        <div style={{ background: C.dangerBg, border: `1px solid rgba(199,95,95,0.2)`, borderRadius: 16, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: C.danger, margin: "0 0 4px" }}>Zone dangereuse</h3>
          <p style={{ fontSize: 12, color: C.textFaint, margin: "0 0 12px" }}>Supprimer toutes les données et repartir à zéro.</p>
          <button onClick={handleReset} style={{ ...btnGhost, borderColor: "rgba(199,95,95,0.3)", color: C.danger }}>Réinitialiser toutes les données</button>
        </div>

        {/* Credits */}
        <div style={{ textAlign: "center", padding: "10px 0" }}>
          <MaisonMonroeLogo size={120} />
          <p style={{ fontSize: 10, color: C.textFaint, letterSpacing: 1, margin: "8px 0 0" }}>StockPilot — Conçu par MaisonMonroe — Genève</p>
        </div>
      </div>
    );
  };

  // ═════════════════════════════════════════════════════════════════════════
  // LICENCE & MENTIONS LÉGALES
  // ═════════════════════════════════════════════════════════════════════════
  const LegalView = () => {
    const today = new Date().toLocaleDateString("fr-CH", { day: "numeric", month: "long", year: "numeric" });
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0 }}>Licence d'utilisation</h1>

        {/* Header block */}
        <div style={{ background: `linear-gradient(135deg, ${C.card}, rgba(200,121,65,0.08))`, border: `1px solid ${C.accent}30`, borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <MaisonMonroeLogo size={160} />
          <p style={{ fontSize: 11, color: C.textFaint, marginTop: 12, letterSpacing: 0.5 }}>CONTRAT DE LICENCE UTILISATEUR FINAL</p>
          <p style={{ fontSize: 11, color: C.textFaint, margin: "4px 0 0" }}>En vigueur à la date d'installation du logiciel</p>
        </div>

        {/* Article 1 — Propriété */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: C.accentGlow, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: C.accent }}>1</div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: 0 }}>Propriété intellectuelle</h3>
          </div>
          <p style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.7, margin: 0 }}>
            Le logiciel StockPilot, incluant l'ensemble de son code source, son design, ses fonctionnalités, ses logos et ses éléments graphiques, est la propriété exclusive de <strong style={{ color: C.text }}>MaisonMonroe</strong>, basée à Genève, Suisse. Aucun transfert de propriété n'est effectué par la mise à disposition de ce logiciel.
          </p>
        </div>

        {/* Article 2 — Licence accordée */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: C.infoBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: C.info }}>2</div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: 0 }}>Licence d'utilisation</h3>
          </div>
          <p style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.7, margin: 0 }}>
            MaisonMonroe accorde à l'acquéreur une <strong style={{ color: C.text }}>licence d'utilisation non exclusive, non transférable et limitée à un seul établissement</strong>. Cette licence autorise uniquement l'utilisation du logiciel dans le cadre de la gestion interne du restaurant ou commerce désigné lors de l'achat.
          </p>
        </div>

        {/* Article 3 — Interdictions */}
        <div style={{ background: C.dangerBg, border: `1px solid rgba(199,95,95,0.25)`, borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(199,95,95,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: C.danger }}>3</div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: C.danger, margin: 0 }}>Interdictions formelles</h3>
          </div>
          <p style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.7, margin: "0 0 12px" }}>
            Il est <strong style={{ color: C.danger }}>strictement interdit</strong> de :
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[
              "Revendre, distribuer ou sous-licencier le logiciel à un tiers, que ce soit à titre gratuit ou payant, sans l'accord écrit préalable de MaisonMonroe.",
              "Partager, copier ou mettre à disposition le logiciel à d'autres établissements, entreprises ou individus à des fins lucratives.",
              "Modifier, décompiler, désassembler ou procéder à de l'ingénierie inverse sur tout ou partie du logiciel.",
              "Supprimer, masquer ou altérer les mentions de propriété, logos et crédits MaisonMonroe intégrés dans le logiciel.",
              "Présenter le logiciel comme étant sa propre création ou celle d'un tiers."
            ].map((text, i) => (
              <div key={i} style={{ display: "flex", gap: 8, padding: "10px 12px", background: "rgba(199,95,95,0.06)", borderRadius: 10 }}>
                <span style={{ color: C.danger, fontWeight: 800, fontSize: 14, lineHeight: 1.5, flexShrink: 0 }}>×</span>
                <p style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.6, margin: 0 }}>{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Article 4 — Poursuites */}
        <div style={{ background: C.card, border: `1px solid ${C.accent}30`, borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: C.warnBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: C.warn }}>4</div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: 0 }}>Sanctions et poursuites judiciaires</h3>
          </div>
          <p style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.7, margin: 0 }}>
            Toute violation des articles ci-dessus expose le contrevenant à des <strong style={{ color: C.warn }}>poursuites judiciaires</strong>. MaisonMonroe se réserve le droit d'engager toute action en justice — civile et/ou pénale — à l'encontre de tout restaurant, magasin, entreprise ou individu qui procéderait à la revente, au partage ou à l'exploitation commerciale non autorisée de ce logiciel. Les <strong style={{ color: C.text }}>dommages et intérêts</strong> réclamés incluront, sans s'y limiter, le préjudice commercial subi, les frais juridiques engagés, ainsi qu'une indemnisation pour atteinte à la propriété intellectuelle.
          </p>
        </div>

        {/* Article 5 — Juridiction */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: C.successBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: C.success }}>5</div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: 0 }}>Droit applicable et juridiction</h3>
          </div>
          <p style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.7, margin: 0 }}>
            Le présent contrat est régi par le <strong style={{ color: C.text }}>droit suisse</strong>. Tout litige relatif à l'interprétation ou à l'exécution de ce contrat sera soumis à la compétence exclusive des <strong style={{ color: C.text }}>tribunaux du canton de Genève</strong>, Suisse.
          </p>
        </div>

        {/* Article 6 — Contact */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: C.accentGlow, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: C.accent }}>6</div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: 0 }}>Contact</h3>
          </div>
          <p style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.7, margin: "0 0 10px" }}>
            Pour toute demande d'autorisation de redistribution, partenariat commercial, ou question relative à cette licence :
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <a href="tel:+41795982503" style={{ display: "flex", alignItems: "center", gap: 8, color: C.text, textDecoration: "none", fontSize: 13, fontWeight: 600, padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: 10, border: `1px solid ${C.border}` }}>
              <span style={{ fontSize: 12, color: C.accentLight }}>Tél</span><span>+41 79 598 25 03</span>
            </a>
            <a href="mailto:maisonmonroe03@gmail.com" style={{ display: "flex", alignItems: "center", gap: 8, color: C.text, textDecoration: "none", fontSize: 13, fontWeight: 600, padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: 10, border: `1px solid ${C.border}` }}>
              <span style={{ fontSize: 12, color: C.accentLight }}>Mail</span><span>maisonmonroe03@gmail.com</span>
            </a>
          </div>
        </div>

        {/* Signature */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "16px 0", borderTop: `1px solid ${C.border}` }}>
          <MaisonMonroeLogo size={130} />
          <p style={{ fontSize: 11, color: C.textFaint, margin: "10px 0 2px", letterSpacing: 0.5, textAlign: "center" }}>MaisonMonroe — Genève, Suisse</p>
          <p style={{ fontSize: 10, color: C.textFaint, margin: 0, textAlign: "center" }}>Tous droits réservés. {new Date().getFullYear()}</p>
        </div>
      </div>
    );
  };

  // ─── Settings Modal (first launch) ─────────────────────────────────────
  const SettingsModal = () => {
    const [name, setName] = useState(businessName);
    const handleSave = () => { setBusinessName(name); setModal(null); };
    return (
      <Modal open title="Bienvenue sur StockPilot" onClose={() => setModal(null)}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ textAlign: "center", padding: "8px 0" }}><Logo size={48} /></div>
          <p style={{ fontSize: 13, color: C.textMuted, textAlign: "center", margin: 0 }}>
            Entrez le nom de votre établissement pour personnaliser l'application.
          </p>
          <Input label="Nom de l'établissement" value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Restaurant Le Jardin, Épicerie du Lac..." />
          <p style={{ fontSize: 11, color: C.textFaint, margin: 0 }}>Vous pourrez le modifier plus tard dans Réglages.</p>
          <button onClick={handleSave} style={{ ...btnAccent, width: "100%", padding: "14px 0" }}>
            {name ? "Commencer" : "Passer pour l'instant"}
          </button>
        </div>
      </Modal>
    );
  };

  const QuickMoveModal = () => {
    const [type, setType] = useState("out");
    const [quantity, setQuantity] = useState("");
    const [reason, setReason] = useState("");
    const [cost, setCost] = useState("");
    const [note, setNote] = useState("");
    const reasons = type === "in" ? REASONS_IN : REASONS_OUT;
    const handleSave = () => {
      if (!quantity || !reason || !editItem) return;
      const unitCost = type === "in" && cost ? parseFloat(cost) : editItem.unitPrice;
      addMovement({ productId: editItem.id, type, quantity: parseFloat(quantity), reason, unitCost, note }); setModal(null);
    };
    return (
      <Modal open title={editItem?.name} onClose={() => setModal(null)}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ padding: "8px 12px", background: "rgba(255,255,255,0.03)", borderRadius: 10, fontSize: 12, color: C.textMuted }}>
            Stock : <strong style={{ color: C.text }}>{editItem?.quantity} {editItem?.unit}</strong>
            {editItem?.avgCost ? <span style={{ marginLeft: 8, color: C.warn }}>CMP : {fmt(editItem.avgCost)}</span> : null}
          </div>
          <div style={{ display: "flex", background: C.bg, borderRadius: 12, padding: 3, gap: 3 }}>
            <button onClick={() => { setType("in"); setReason(""); }} style={{ flex: 1, padding: "10px 0", borderRadius: 10, fontSize: 12, fontWeight: 700, border: "none", cursor: "pointer", fontFamily: "inherit", background: type === "in" ? C.successBg : "transparent", color: type === "in" ? C.success : C.textFaint }}>Entrée</button>
            <button onClick={() => { setType("out"); setReason(""); }} style={{ flex: 1, padding: "10px 0", borderRadius: 10, fontSize: 12, fontWeight: 700, border: "none", cursor: "pointer", fontFamily: "inherit", background: type === "out" ? C.dangerBg : "transparent", color: type === "out" ? C.danger : C.textFaint }}>Sortie</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: type === "in" ? "1fr 1fr" : "1fr", gap: 10 }}>
            <Input label="Quantité" type="number" min="0" step="0.1" value={quantity} onChange={e => setQuantity(e.target.value)} />
            {type === "in" && <Input label="Coût unit. (CHF)" type="number" min="0" step="0.01" value={cost} onChange={e => setCost(e.target.value)} placeholder={editItem ? `${editItem.unitPrice}` : ""} />}
          </div>
          <Select label="Raison" value={reason} onChange={setReason} placeholder="Motif" options={reasons} />
          <Textarea label="Note" value={note} onChange={e => setNote(e.target.value)} placeholder="Optionnel..." />
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button onClick={() => setModal(null)} style={{ ...btnGhost, flex: 1 }}>Annuler</button>
            <button onClick={handleSave} disabled={!quantity || !reason}
              style={{ ...btnAccent, flex: 1, opacity: (!quantity || !reason) ? 0.3 : 1, background: type === "in" ? `linear-gradient(135deg, ${C.success}, #82b58d)` : `linear-gradient(135deg, ${C.danger}, #d47a7a)`, color: "#fff" }}>
              Valider
            </button>
          </div>
        </div>
      </Modal>
    );
  };

  // ═════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═════════════════════════════════════════════════════════════════════════

  // If not unlocked, show lock screen
  if (!unlocked) return <LockScreen />;

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Outfit', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; }
        body { margin: 0; background: ${C.bg}; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.06); border-radius: 3px; }
        ::selection { background: ${C.accent}40; }
        @media(max-width:639px){ .desk-only { display: none!important; } .main-wrap { margin-left: 0!important; padding-bottom: 80px!important; } }
        @media(min-width:640px){ .mob-only { display: none!important; } }
      `}</style>

      {/* ── Desktop Sidebar ── */}
      <aside className="desk-only" style={{
        position: "fixed", left: 0, top: 0, bottom: 0, width: 72, display: "flex", flexDirection: "column", alignItems: "center",
        padding: "20px 0", gap: 4, background: C.surface, borderRight: `1px solid ${C.border}`, zIndex: 40
      }}>
        <div style={{ marginBottom: 16 }}><LogoMini size={36} /></div>
        {navItems.map(item => {
          const active = view === item.id;
          return (
            <button key={item.id} onClick={() => setView(item.id)} style={{
              position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
              width: 58, padding: "10px 0", borderRadius: 12, fontSize: 9, fontWeight: active ? 700 : 500,
              border: "none", cursor: "pointer", transition: "all 0.2s", fontFamily: "inherit",
              background: active ? C.accentGlow : "transparent", color: active ? C.accentLight : C.textFaint,
            }}>
              <item.icon size={18} strokeWidth={active ? 2.2 : 1.5} />
              <span style={{ letterSpacing: 0.3 }}>{item.label}</span>
              {item.id === "inventory" && alerts.length > 0 && (
                <span style={{ position: "absolute", top: 4, right: 6, width: 16, height: 16, borderRadius: "50%", background: C.danger, fontSize: 9, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>{alerts.length}</span>
              )}
            </button>
          );
        })}
        <div style={{ marginTop: "auto", paddingBottom: 8, opacity: 0.5 }}><MMMonogram /></div>
      </aside>

      {/* ── Mobile Bottom Nav ── */}
      <nav className="mob-only" style={{
        position: "fixed", bottom: 0, left: 0, right: 0, display: "flex", justifyContent: "space-around",
        background: `${C.surface}f0`, backdropFilter: "blur(16px)", borderTop: `1px solid ${C.border}`,
        zIndex: 40, padding: "6px 4px", paddingBottom: "calc(6px + env(safe-area-inset-bottom))"
      }}>
        {navItems.map(item => {
          const active = view === item.id;
          return (
            <button key={item.id} onClick={() => setView(item.id)} style={{
              position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 1,
              padding: "6px 12px", borderRadius: 12, fontSize: 9, fontWeight: active ? 700 : 500,
              border: "none", cursor: "pointer", background: "transparent", fontFamily: "inherit",
              color: active ? C.accentLight : C.textFaint,
            }}>
              <item.icon size={18} strokeWidth={active ? 2.2 : 1.5} />
              <span>{item.label}</span>
              {item.id === "inventory" && alerts.length > 0 && (
                <span style={{ position: "absolute", top: 0, right: 4, width: 14, height: 14, borderRadius: "50%", background: C.danger, fontSize: 8, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>{alerts.length}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ── Main Content ── */}
      <main className="main-wrap" style={{ marginLeft: 72, padding: "24px 20px", maxWidth: 900 }}>
        {view === "dashboard" && <Dashboard />}
        {view === "inventory" && <Inventory />}
        {view === "movement" && <MovementView />}
        {view === "history" && <HistoryView />}
        {view === "suppliers" && <SuppliersView />}
        {view === "settings" && <SettingsView />}
        {view === "legal" && <LegalView />}

        <footer style={{ marginTop: 40, paddingTop: 20, borderTop: `1px solid ${C.border}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, paddingBottom: 8 }}>
          {businessName && <p style={{ fontSize: 12, color: C.textMuted, fontWeight: 600, letterSpacing: 1, margin: 0, textTransform: "uppercase" }}>{businessName}</p>}
          <MaisonMonroeLogo size={140} />
          <p style={{ fontSize: 10, color: C.textFaint, letterSpacing: 1, margin: 0, textAlign: "center" }}>Conçu et développé par MaisonMonroe — Genève, Suisse</p>
        </footer>
      </main>

      {/* ── Modals ── */}
      {modal === "product" && <ProductModal />}
      {modal === "supplier" && <SupplierModal />}
      {modal === "quickMove" && <QuickMoveModal />}
      {modal === "settings" && <SettingsModal />}
    </div>
  );
}
