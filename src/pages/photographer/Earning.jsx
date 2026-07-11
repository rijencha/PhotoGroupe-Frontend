import React, { useMemo, useState, useCallback, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import {
  ChevronDown, ArrowUpRight, Clock, Wallet, TrendingUp,
  Check, ArrowDownToLine, ShieldCheck, Landmark,
  Smartphone, Plus, X,
} from "lucide-react";

// ── Shared helpers ────────────────────────────────────────────────────────────

function formatNPR(n) {
  return "Rs " + n.toLocaleString("en-IN");
}
function maskEsewa(id) {
  if (id.length <= 4) return id;
  return id.slice(0, 2) + "••••••" + id.slice(-2);
}

// ── Data ──────────────────────────────────────────────────────────────────────

const trend = [
  { month: "Feb", booking: 18400, workshop: 6200 },
  { month: "Mar", booking: 22100, workshop: 4100 },
  { month: "Apr", booking: 19800, workshop: 9600 },
  { month: "May", booking: 27300, workshop: 5400 },
  { month: "Jun", booking: 24900, workshop: 11800 },
  { month: "Jul", booking: 31200, workshop: 7100 },
];

const transactions = [
  { id: "TX-1042", date: "Jul 3, 2026",  source: "Booking",  label: "Sabina R. — Wedding session",       gross: 18000, commission: 2160, net: 15840, status: "Released" },
  { id: "TX-1041", date: "Jul 1, 2026",  source: "Workshop", label: "Portrait Lighting Basics",           gross: 9600,  commission: 1152, net: 8448,  status: "Released" },
  { id: "TX-1039", date: "Jun 27, 2026", source: "Booking",  label: "Anup T. — Mehendi coverage",        gross: 12500, commission: 1500, net: 11000, status: "Held" },
  { id: "TX-1036", date: "Jun 22, 2026", source: "Booking",  label: "Priya S. — Reception",              gross: 22000, commission: 2640, net: 19360, status: "Released" },
  { id: "TX-1033", date: "Jun 18, 2026", source: "Workshop", label: "Street Photography Walk",           gross: 5400,  commission: 648,  net: 4752,  status: "Pending" },
  { id: "TX-1030", date: "Jun 12, 2026", source: "Booking",  label: "Kiran M. — Product shoot",         gross: 8200,  commission: 984,  net: 7216,  status: "Released" },
];

const AVAILABLE_BALANCE = 24300;
const MIN_WITHDRAWAL    = 1000;

const initialAccounts = [
  { id: "acc-1", type: "bank",   label: "NIC Asia Bank", detail: "•••• 4471",    holder: "Rijen Maharjan" },
  { id: "acc-2", type: "esewa",  label: "eSewa",         detail: "98••••••32",   holder: "Rijen Maharjan" },
];

const initialHistory = [
  { id: "WD-2231", date: "Jul 4, 2026",  method: "eSewa", detail: "98••••••32",           amount: 12000, status: "Completed",  ref: "ESW-88213" },
  { id: "WD-2214", date: "Jun 26, 2026", method: "Bank",  detail: "NIC Asia •••• 4471",   amount: 8500,  status: "Completed",  ref: "BNK-71029" },
  { id: "WD-2198", date: "Jun 14, 2026", method: "Bank",  detail: "NIC Asia •••• 4471",   amount: 15000, status: "Failed",     ref: "BNK-70551" },
  { id: "WD-2185", date: "Jun 2, 2026",  method: "eSewa", detail: "98••••••32",           amount: 6200,  status: "Processing", ref: "ESW-86904" },
];

const TX_STATUS_STYLE = {
  Released:   "text-emerald-600 bg-emerald-50",
  Held:       "text-amber-600  bg-amber-50",
  Pending:    "text-slate-500  bg-slate-100",
};

const WD_STATUS_STYLE = {
  Completed:  "text-emerald-600 bg-emerald-50",
  Processing: "text-amber-600  bg-amber-50",
  Failed:     "text-rose-500   bg-rose-50",
};

// ── Shared sub-components ─────────────────────────────────────────────────────

function StatCard({ icon: Icon, iconBg, iconColor, label, value, sub, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="bg-white border border-slate-100 rounded-2xl p-5 flex items-start justify-between gap-3 hover:border-slate-200 hover:shadow-sm transition-all"
    >
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">{label}</p>
        <p className="text-2xl font-semibold text-slate-800 leading-tight mb-1 font-mono">{value}</p>
        {sub && <p className="text-xs text-slate-400">{sub}</p>}
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
        <Icon className={`w-5 h-5 ${iconColor}`} strokeWidth={2} />
      </div>
    </motion.div>
  );
}

function ApertureDial({ percent = 12, size = 156 }) {
  const blades = 8, radius = size / 2, ringRadius = radius - 14;
  const circumference = 2 * Math.PI * ringRadius;
  const cutLength = (percent / 100) * circumference;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={radius} cy={radius} r={radius - 2} fill="none" stroke="#e2e8f0" strokeWidth="1" />
        <circle cx={radius} cy={radius} r={ringRadius} fill="none" stroke="#f1f5f9" strokeWidth="20" />
        <motion.circle cx={radius} cy={radius} r={ringRadius} fill="none" stroke="#f43f5e"
          strokeWidth="20" strokeDasharray={`${cutLength} ${circumference}`}
          transform={`rotate(-90 ${radius} ${radius})`} strokeLinecap="butt"
          initial={{ strokeDasharray: `0 ${circumference}` }}
          animate={{ strokeDasharray: `${cutLength} ${circumference}` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
        {Array.from({ length: blades }).map((_, i) => {
          const angle = (i / blades) * 2 * Math.PI;
          return <line key={i}
            x1={radius + Math.cos(angle) * (radius - 4)}  y1={radius + Math.sin(angle) * (radius - 4)}
            x2={radius + Math.cos(angle) * (radius - 10)} y2={radius + Math.sin(angle) * (radius - 10)}
            stroke="#ffffff" strokeWidth="2"
          />;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-[22px] font-semibold text-slate-800">{percent}%</span>
        <span className="text-[10px] tracking-wide uppercase text-slate-400">platform fee</span>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 shadow-sm">
      <div className="mb-1.5 text-xs font-semibold text-slate-700">{label} 2026</div>
      {payload.map(p => (
        <div key={p.dataKey} className="flex justify-between gap-4 text-xs">
          <span className="capitalize text-slate-400">{p.dataKey}</span>
          <span className="font-mono text-slate-700">{formatNPR(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
      <span className="text-[11.5px] text-slate-400">{label}</span>
    </div>
  );
}

function StatusFilterSelect({ value, onChange, options }) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const ref = useRef(null);

  const openMenu = useCallback(() => {
    const rect = ref.current?.getBoundingClientRect();
    if (rect) setCoords({ top: rect.bottom + 6, left: rect.right });
    setOpen(o => !o);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    window.addEventListener("mousedown", close);
    window.addEventListener("scroll", () => setOpen(false), true);
    return () => window.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <>
      <button ref={ref} onClick={openMenu}
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-50 transition-colors"
      >
        {value}
        <ChevronDown size={14} className={`text-slate-400 transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && createPortal(
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
          style={{ position: "fixed", top: coords.top, left: coords.left, transform: "translateX(-100%)" }}
          className="z-[9999] min-w-[140px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
        >
          {options.map(opt => (
            <div key={opt} onClick={() => { onChange(opt); setOpen(false); }}
              className={`flex cursor-pointer items-center justify-between px-3 py-2.5 text-[13px] hover:bg-slate-50 ${opt === value ? "text-sky-600 font-medium" : "text-slate-700"}`}
            >
              {opt} {opt === value && <Check size={13} />}
            </div>
          ))}
        </motion.div>,
        document.body
      )}
    </>
  );
}

// ── Withdrawal sub-components ─────────────────────────────────────────────────

function Field({ label, value, onChange, placeholder }) {
  return (
    <div className="mb-3.5">
      <label className="mb-1.5 block text-xs text-slate-400">{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full rounded-[9px] border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13.5px] text-slate-700 outline-none focus:border-sky-400 focus:bg-white transition-colors"
      />
    </div>
  );
}

function AddAccountModal({ onClose, onSave }) {
  const [method, setMethod]               = useState("bank");
  const [holder, setHolder]               = useState("");
  const [bankName, setBankName]           = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [esewaId, setEsewaId]             = useState("");

  const canSave = holder.trim().length > 1 &&
    (method === "bank" ? bankName.trim().length > 1 && accountNumber.trim().length >= 6 : esewaId.trim().length >= 6);

  const handleSave = () => {
    if (!canSave) return;
    onSave({
      id: `acc-${Date.now()}`, type: method,
      label: method === "bank" ? bankName : "eSewa",
      detail: method === "bank" ? `•••• ${accountNumber.slice(-4)}` : maskEsewa(esewaId),
      holder,
    });
  };

  return createPortal(
    <div onClick={onClose} className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4">
      <motion.div initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.15 }} onClick={e => e.stopPropagation()}
        className="w-full max-w-[420px] rounded-2xl border border-slate-100 bg-white p-[22px] shadow-xl"
      >
        <div className="mb-[18px] flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-700">Add payout account</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 transition-colors"><X size={16} /></button>
        </div>
        <div className="mb-4 flex gap-2">
          {[{ key: "bank", label: "Bank account", Icon: Landmark }, { key: "esewa", label: "eSewa", Icon: Smartphone }].map(opt => (
            <button key={opt.key} onClick={() => setMethod(opt.key)}
              className={`flex flex-1 items-center justify-center gap-[7px] rounded-[10px] border py-2.5 text-[13px] font-medium transition-colors ${method === opt.key ? "border-sky-500 bg-sky-50 text-sky-600" : "border-slate-200 bg-slate-50 text-slate-400 hover:bg-slate-100"}`}
            >
              <opt.Icon size={14} /> {opt.label}
            </button>
          ))}
        </div>
        <Field label="Account holder name" value={holder} onChange={setHolder} placeholder="As it appears on the account" />
        {method === "bank" ? (
          <>
            <Field label="Bank name" value={bankName} onChange={setBankName} placeholder="e.g. NIC Asia Bank" />
            <Field label="Account number" value={accountNumber} onChange={setAccountNumber} placeholder="Digits only" />
          </>
        ) : (
          <Field label="eSewa ID" value={esewaId} onChange={setEsewaId} placeholder="Registered mobile number" />
        )}
        <button onClick={handleSave} disabled={!canSave}
          className={`mt-1.5 w-full rounded-[10px] py-[11px] text-[13.5px] font-semibold transition-colors ${canSave ? "bg-sky-600 text-white hover:bg-sky-700" : "cursor-not-allowed bg-slate-100 text-slate-400"}`}
        >Save account</button>
      </motion.div>
    </div>,
    document.body
  );
}

function AccountSelect({ accounts, selected, onSelect, onAddNew }) {
  const [open, setOpen] = useState(false);
  const current = accounts.find(a => a.id === selected);
  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-[11px] hover:bg-slate-100 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          {current ? (
            <>
              {current.type === "bank" ? <Landmark size={15} className="text-amber-500" /> : <Smartphone size={15} className="text-amber-500" />}
              <span className="text-[13.5px] text-slate-700">{current.label} · {current.detail}</span>
            </>
          ) : <span className="text-[13.5px] text-slate-400">Select a payout account</span>}
        </div>
        <ChevronDown size={14} className={`text-slate-400 transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-20 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {accounts.map(a => (
            <div key={a.id} onClick={() => { onSelect(a.id); setOpen(false); }}
              className={`flex items-center justify-between px-3.5 py-2.5 text-[13.5px] cursor-pointer hover:bg-slate-50 ${a.id === selected ? "text-sky-600 font-medium" : "text-slate-700"}`}
            >
              <span className="flex items-center gap-2.5">
                {a.type === "bank" ? <Landmark size={14} /> : <Smartphone size={14} />}
                {a.label} · {a.detail}
              </span>
              {a.id === selected && <Check size={13} />}
            </div>
          ))}
          <div onClick={() => { setOpen(false); onAddNew(); }}
            className="flex items-center gap-2 border-t border-slate-100 px-3.5 py-2.5 text-[13px] text-sky-600 cursor-pointer hover:bg-slate-50"
          >
            <Plus size={14} /> Add new account
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tab: Earnings ─────────────────────────────────────────────────────────────

function EarningsTab() {
  const [statusFilter, setStatusFilter] = useState("All statuses");

  const filtered = useMemo(() => {
    if (statusFilter === "All statuses") return transactions;
    return transactions.filter(t => t.status === statusFilter);
  }, [statusFilter]);

  const totals = useMemo(() => {
    const gross      = transactions.reduce((s, t) => s + t.gross, 0);
    const commission = transactions.reduce((s, t) => s + t.commission, 0);
    const net        = gross - commission;
    const pending    = transactions.filter(t => t.status !== "Released").reduce((s, t) => s + t.net, 0);
    const available  = transactions.filter(t => t.status === "Released").reduce((s, t) => s + t.net, 0);
    return { gross, commission, net, pending, available };
  }, []);

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-slate-100 bg-white px-7 py-6 hover:shadow-sm transition-all"
      >
        <div className="min-w-[280px] flex-1">
          <div className="mb-2.5 flex items-center gap-2">
            <Wallet size={15} className="text-amber-500" />
            <span className="text-[12.5px] tracking-wide text-slate-400">Available for payout</span>
          </div>
          <div className="font-mono text-[40px] font-semibold leading-none text-slate-800">{formatNPR(totals.available)}</div>
          <div className="mt-[18px] flex flex-wrap gap-6">
            <div>
              <div className="text-[11px] uppercase tracking-wide text-slate-400">Gross earned</div>
              <div className="mt-1 font-mono text-sm text-slate-700">{formatNPR(totals.gross)}</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wide text-rose-500">Commission (12%)</div>
              <div className="mt-1 font-mono text-sm text-rose-500">−{formatNPR(totals.commission)}</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wide text-emerald-600">Net earned</div>
              <div className="mt-1 font-mono text-sm text-emerald-600">{formatNPR(totals.net)}</div>
            </div>
          </div>
        </div>
        <ApertureDial percent={12} />
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={TrendingUp}  iconBg="bg-amber-50"  iconColor="text-amber-600"  label="This month"      value={formatNPR(31200 + 7100)} sub="Jul 1 – Jul 5, 2026"             delay={0.05} />
        <StatCard icon={Clock}       iconBg="bg-slate-100" iconColor="text-slate-500"  label="Pending release" value={formatNPR(totals.pending)} sub="In escrow or awaiting review"  delay={0.1} />
        <StatCard icon={ArrowUpRight} iconBg="bg-emerald-50" iconColor="text-emerald-600" label="Lifetime net" value={formatNPR(totals.net)}    sub="Since your first booking"       delay={0.15} />
      </div>

      {/* Chart */}
      <div className="rounded-2xl border border-slate-100 bg-white px-5 pb-2 pt-5 hover:shadow-sm transition-all">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-slate-700">Earnings over time</h2>
          <div className="flex gap-3.5">
            <LegendDot color="#f59e0b" label="Booking" />
            <LegendDot color="#10b981" label="Workshop" />
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={trend} margin={{ top: 16, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="bookingFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="workshopFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#10b981" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `${v / 1000}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="booking"  stroke="#f59e0b" strokeWidth={2} fill="url(#bookingFill)" />
            <Area type="monotone" dataKey="workshop" stroke="#10b981" strokeWidth={2} fill="url(#workshopFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Transactions */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white hover:shadow-sm transition-all">
        <div className="flex items-center justify-between px-5 pb-3 pt-4">
          <h2 className="text-[15px] font-semibold text-slate-700">Transactions</h2>
          <StatusFilterSelect value={statusFilter} onChange={setStatusFilter} options={["All statuses", "Released", "Held", "Pending"]} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50">
                {["Date", "Source", "Booking / workshop", "Gross", "Fee", "Net", "Status"].map((h, i) => (
                  <th key={h} className={`px-5 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400 ${i >= 3 && i <= 5 ? "text-right" : "text-left"}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((t, idx) => (
                <motion.tr key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: idx * 0.03 }} className="border-t border-slate-100"
                >
                  <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-400">{t.date}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-[13px]">
                    <span className={`text-[12.5px] font-medium ${t.source === "Booking" ? "text-amber-600" : "text-emerald-600"}`}>{t.source}</span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-700">{t.label}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[13px] text-slate-500">{formatNPR(t.gross)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[13px] text-rose-500">−{formatNPR(t.commission)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[13px] font-semibold text-slate-800">{formatNPR(t.net)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${TX_STATUS_STYLE[t.status]}`}>{t.status}</span>
                  </td>
                </motion.tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-7 text-center text-[13px] text-slate-400">No transactions match this filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Tab: Withdrawal ───────────────────────────────────────────────────────────

function WithdrawalTab() {
  const [accounts,        setAccounts]        = useState(initialAccounts);
  const [selectedAccount, setSelectedAccount] = useState(initialAccounts[0].id);
  const [amount,          setAmount]          = useState("");
  const [showModal,       setShowModal]       = useState(false);
  const [history,         setHistory]         = useState(initialHistory);
  const [toast,           setToast]           = useState(null);

  const numericAmount = Number(amount || 0);
  const error = amount === "" ? null
    : numericAmount < MIN_WITHDRAWAL  ? `Minimum withdrawal is ${formatNPR(MIN_WITHDRAWAL)}`
    : numericAmount > AVAILABLE_BALANCE ? "Amount exceeds available balance"
    : null;

  const canSubmit = numericAmount > 0 && !error && selectedAccount;
  const remainingAfter = Math.max(AVAILABLE_BALANCE - numericAmount, 0);

  const handleAddAccount = (acc) => {
    setAccounts(prev => [...prev, acc]);
    setSelectedAccount(acc.id);
    setShowModal(false);
  };

  const handleWithdraw = () => {
    if (!canSubmit) return;
    const acc = accounts.find(a => a.id === selectedAccount);
    setHistory(prev => [{
      id: `WD-${Math.floor(2200 + Math.random() * 90)}`,
      date: "Jul 6, 2026",
      method: acc.type === "bank" ? "Bank" : "eSewa",
      detail: `${acc.label} ${acc.detail}`,
      amount: numericAmount,
      status: "Processing",
      ref: `${acc.type === "bank" ? "BNK" : "ESW"}-${Math.floor(70000 + Math.random() * 9999)}`,
    }, ...prev]);
    setAmount("");
    setToast(`Withdrawal request for ${formatNPR(numericAmount)} submitted`);
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="relative space-y-6">
      <div className="max-w-[760px] space-y-6">
        {/* Withdraw card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
          className="rounded-2xl border border-slate-100 bg-white px-[26px] py-6 hover:shadow-sm transition-all"
        >
          <div className="mb-2 flex items-center gap-2">
            <Wallet size={15} className="text-amber-500" />
            <span className="text-[12.5px] text-slate-400">Available balance</span>
          </div>
          <div className="mb-[22px] font-mono text-[34px] font-semibold text-slate-800">{formatNPR(AVAILABLE_BALANCE)}</div>

          <label className="mb-1.5 block text-xs text-slate-400">Amount to withdraw</label>
          <div className={`mb-1.5 flex items-center rounded-[10px] border bg-slate-50 px-3.5 ${error ? "border-rose-400" : "border-slate-200"}`}>
            <span className="mr-1.5 font-mono text-base text-slate-400">Rs</span>
            <input value={amount} onChange={e => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder="0"
              className="flex-1 bg-transparent py-2.5 font-mono text-xl text-slate-800 outline-none"
            />
            <button onClick={() => setAmount(String(AVAILABLE_BALANCE))}
              className="rounded-[7px] bg-amber-50 px-2.5 py-1.5 text-[11.5px] font-semibold text-amber-600 hover:bg-amber-100 transition-colors"
            >MAX</button>
          </div>
          <div className="mb-3.5 min-h-[18px]">
            {error ? (
              <span className="text-xs text-rose-500">{error}</span>
            ) : amount ? (
              <span className="text-xs text-slate-400">Remaining balance after withdrawal: {formatNPR(remainingAfter)}</span>
            ) : (
              <span className="text-xs text-slate-400">Minimum withdrawal is {formatNPR(MIN_WITHDRAWAL)}</span>
            )}
          </div>

          <label className="mb-1.5 block text-xs text-slate-400">Send to</label>
          <div className="mb-[18px]">
            <AccountSelect accounts={accounts} selected={selectedAccount} onSelect={setSelectedAccount} onAddNew={() => setShowModal(true)} />
          </div>

          <button onClick={handleWithdraw} disabled={!canSubmit}
            className={`flex w-full items-center justify-center gap-2 rounded-[11px] py-[13px] text-[14.5px] font-semibold transition-colors ${canSubmit ? "bg-sky-600 text-white hover:bg-sky-700" : "cursor-not-allowed bg-slate-100 text-slate-400"}`}
          >
            <ArrowDownToLine size={16} /> Withdraw {amount ? formatNPR(numericAmount) : ""}
          </button>

          <div className="mt-3 flex items-center justify-center gap-1.5">
            <ShieldCheck size={12} className="text-slate-400" />
            <span className="text-[11px] text-slate-400">Payouts are typically processed within 1–2 business days</span>
          </div>
        </motion.div>

        {/* Withdrawal history */}
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white hover:shadow-sm transition-all">
          <div className="px-5 pb-3 pt-4">
            <h2 className="text-[15px] font-semibold text-slate-700">Withdrawal history</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50">
                  {["Date", "Sent to", "Amount", "Reference", "Status"].map((h, i) => (
                    <th key={h} className={`px-5 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400 ${i === 2 ? "text-right" : "text-left"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((h, idx) => (
                  <motion.tr key={h.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: idx * 0.03 }} className="border-t border-slate-100"
                  >
                    <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-400">{h.date}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-700">
                      <div className="flex items-center gap-2">
                        {h.method === "Bank" ? <Landmark size={13} className="text-slate-400" /> : <Smartphone size={13} className="text-slate-400" />}
                        {h.detail}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[13px] font-semibold text-slate-800">{formatNPR(h.amount)}</td>
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-400">{h.ref}</td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${WD_STATUS_STYLE[h.status]}`}>{h.status}</span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && <AddAccountModal onClose={() => setShowModal(false)} onSave={handleAddAccount} />}

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 z-[9999] -translate-x-1/2 rounded-xl border border-emerald-200 bg-white px-[18px] py-3 text-[13px] text-slate-700 shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

const TABS = [
  { key: "earnings",   label: "Earnings" },
  { key: "withdrawal", label: "Withdrawal" },
];

export default function Earning() {
  const [activeTab, setActiveTab] = useState("earnings");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-700">Earnings & Withdrawals</h1>
        <p className="text-sm text-slate-400 mt-0.5">Track your income and move funds to your account</p>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 rounded-xl border border-slate-100 bg-white p-1 w-fit shadow-sm">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
              activeTab === tab.key
                ? "bg-sky-500 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          {activeTab === "earnings"   && <EarningsTab />}
          {activeTab === "withdrawal" && <WithdrawalTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}