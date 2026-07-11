import React, { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet,
  Landmark,
  Smartphone,
  Plus,
  X,
  ChevronDown,
  Check,
  ArrowDownToLine,
  ShieldCheck,
} from "lucide-react";

/* ---------------------------------------------------------
   Reskinned to match Dashboard.jsx's light admin theme:
   white surfaces, slate-100 borders, slate-700/400 text,
   sky/emerald/amber/rose accents, rounded-2xl.
--------------------------------------------------------- */

const AVAILABLE_BALANCE = 24300;
const MIN_WITHDRAWAL = 1000;

const initialAccounts = [
  { id: "acc-1", type: "bank", label: "NIC Asia Bank", detail: "•••• 4471", holder: "Rijen Maharjan" },
  { id: "acc-2", type: "esewa", label: "eSewa", detail: "98••••••32", holder: "Rijen Maharjan" },
];

const initialHistory = [
  { id: "WD-2231", date: "Jul 4, 2026", method: "eSewa", detail: "98••••••32", amount: 12000, status: "Completed", ref: "ESW-88213" },
  { id: "WD-2214", date: "Jun 26, 2026", method: "Bank", detail: "NIC Asia •••• 4471", amount: 8500, status: "Completed", ref: "BNK-71029" },
  { id: "WD-2198", date: "Jun 14, 2026", method: "Bank", detail: "NIC Asia •••• 4471", amount: 15000, status: "Failed", ref: "BNK-70551" },
  { id: "WD-2185", date: "Jun 2, 2026", method: "eSewa", detail: "98••••••32", amount: 6200, status: "Processing", ref: "ESW-86904" },
];

const STATUS_STYLE = {
  Completed: "text-emerald-600 bg-emerald-50",
  Processing: "text-amber-600 bg-amber-50",
  Failed: "text-rose-500 bg-rose-50",
};

function formatNPR(n) {
  return "Rs " + n.toLocaleString("en-IN");
}

function maskEsewa(id) {
  if (id.length <= 4) return id;
  return id.slice(0, 2) + "••••••" + id.slice(-2);
}

/* ---------------- Add account modal (portalled per app convention) ---------------- */
function AddAccountModal({ onClose, onSave }) {
  const [method, setMethod] = useState("bank");
  const [holder, setHolder] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [esewaId, setEsewaId] = useState("");

  const canSave =
    holder.trim().length > 1 &&
    (method === "bank" ? bankName.trim().length > 1 && accountNumber.trim().length >= 6 : esewaId.trim().length >= 6);

  const handleSave = () => {
    if (!canSave) return;
    onSave({
      id: `acc-${Date.now()}`,
      type: method,
      label: method === "bank" ? bankName : "eSewa",
      detail: method === "bank" ? `•••• ${accountNumber.slice(-4)}` : maskEsewa(esewaId),
      holder,
    });
  };

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.15 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] rounded-2xl border border-slate-100 bg-white p-[22px] shadow-xl"
      >
        <div className="mb-[18px] flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-700">Add payout account</h3>
          <button onClick={onClose} className="flex p-1 text-slate-400 hover:text-slate-600 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Method toggle */}
        <div className="mb-4 flex gap-2">
          {[
            { key: "bank", label: "Bank account", icon: Landmark },
            { key: "esewa", label: "eSewa", icon: Smartphone },
          ].map((opt) => (
            <button
              key={opt.key}
              onClick={() => setMethod(opt.key)}
              className={`flex flex-1 items-center justify-center gap-[7px] rounded-[10px] border py-2.5 text-[13px] font-medium transition-colors ${
                method === opt.key
                  ? "border-sky-500 bg-sky-50 text-sky-600"
                  : "border-slate-200 bg-slate-50 text-slate-400 hover:bg-slate-100"
              }`}
            >
              <opt.icon size={14} /> {opt.label}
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

        <button
          onClick={handleSave}
          disabled={!canSave}
          className={`mt-1.5 w-full rounded-[10px] py-[11px] text-[13.5px] font-semibold transition-colors ${
            canSave
              ? "bg-sky-600 text-white hover:bg-sky-700"
              : "cursor-not-allowed bg-slate-100 text-slate-400"
          }`}
        >
          Save account
        </button>
      </motion.div>
    </div>,
    document.body
  );
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <div className="mb-3.5">
      <label className="mb-1.5 block text-xs text-slate-400">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-[9px] border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13.5px] text-slate-700 outline-none focus:border-sky-400 focus:bg-white transition-colors"
      />
    </div>
  );
}

/* ---------------- Account picker ---------------- */
function AccountSelect({ accounts, selected, onSelect, onAddNew }) {
  const [open, setOpen] = useState(false);
  const current = accounts.find((a) => a.id === selected);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-[11px] hover:bg-slate-100 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          {current ? (
            <>
              {current.type === "bank" ? (
                <Landmark size={15} className="text-amber-500" />
              ) : (
                <Smartphone size={15} className="text-amber-500" />
              )}
              <span className="text-[13.5px] text-slate-700">
                {current.label} · {current.detail}
              </span>
            </>
          ) : (
            <span className="text-[13.5px] text-slate-400">Select a payout account</span>
          )}
        </div>
        <ChevronDown
          size={14}
          className={`text-slate-400 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-20 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {accounts.map((a) => (
            <div
              key={a.id}
              onClick={() => {
                onSelect(a.id);
                setOpen(false);
              }}
              className={`flex items-center justify-between px-3.5 py-2.5 text-[13.5px] cursor-pointer hover:bg-slate-50 ${
                a.id === selected ? "text-sky-600 font-medium" : "text-slate-700"
              }`}
            >
              <span className="flex items-center gap-2.5">
                {a.type === "bank" ? <Landmark size={14} /> : <Smartphone size={14} />}
                {a.label} · {a.detail}
              </span>
              {a.id === selected && <Check size={13} />}
            </div>
          ))}
          <div
            onClick={() => {
              setOpen(false);
              onAddNew();
            }}
            className="flex items-center gap-2 border-t border-slate-100 px-3.5 py-2.5 text-[13px] text-sky-600 cursor-pointer hover:bg-slate-50"
          >
            <Plus size={14} /> Add new account
          </div>
        </div>
      )}
    </div>
  );
}

export default function Withdrawal() {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [selectedAccount, setSelectedAccount] = useState(initialAccounts[0].id);
  const [amount, setAmount] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [history, setHistory] = useState(initialHistory);
  const [toast, setToast] = useState(null);

  const numericAmount = Number(amount || 0);
  const error =
    amount === ""
      ? null
      : numericAmount < MIN_WITHDRAWAL
      ? `Minimum withdrawal is ${formatNPR(MIN_WITHDRAWAL)}`
      : numericAmount > AVAILABLE_BALANCE
      ? "Amount exceeds available balance"
      : null;

  const canSubmit = numericAmount > 0 && !error && selectedAccount;

  const handleAddAccount = (acc) => {
    setAccounts((prev) => [...prev, acc]);
    setSelectedAccount(acc.id);
    setShowModal(false);
  };

  const handleWithdraw = () => {
    if (!canSubmit) return;
    const acc = accounts.find((a) => a.id === selectedAccount);
    const entry = {
      id: `WD-${Math.floor(2200 + Math.random() * 90)}`,
      date: "Jul 6, 2026",
      method: acc.type === "bank" ? "Bank" : "eSewa",
      detail: `${acc.label} ${acc.detail}`,
      amount: numericAmount,
      status: "Processing",
      ref: `${acc.type === "bank" ? "BNK" : "ESW"}-${Math.floor(70000 + Math.random() * 9999)}`,
    };
    setHistory((prev) => [entry, ...prev]);
    setAmount("");
    setToast(`Withdrawal request for ${formatNPR(numericAmount)} submitted`);
    setTimeout(() => setToast(null), 3500);
  };

  const remainingAfter = Math.max(AVAILABLE_BALANCE - numericAmount, 0);

  return (
    <div className="relative space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-700">Withdraw</h1>
        <p className="text-sm text-slate-400 mt-0.5">Move your net earnings to your bank or eSewa</p>
      </div>

      <div className="max-w-[760px] space-y-6">
        {/* Withdraw card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl border border-slate-100 bg-white px-[26px] py-6 hover:shadow-sm transition-all"
        >
          <div className="mb-2 flex items-center gap-2">
            <Wallet size={15} className="text-amber-500" />
            <span className="text-[12.5px] text-slate-400">Available balance</span>
          </div>
          <div className="mb-[22px] font-mono text-[34px] font-semibold text-slate-800">
            {formatNPR(AVAILABLE_BALANCE)}
          </div>

          {/* Amount input */}
          <label className="mb-1.5 block text-xs text-slate-400">Amount to withdraw</label>
          <div
            className={`mb-1.5 flex items-center rounded-[10px] border bg-slate-50 px-3.5 ${
              error ? "border-rose-400" : "border-slate-200"
            }`}
          >
            <span className="mr-1.5 font-mono text-base text-slate-400">Rs</span>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder="0"
              className="flex-1 bg-transparent py-2.5 font-mono text-xl text-slate-800 outline-none"
            />
            <button
              onClick={() => setAmount(String(AVAILABLE_BALANCE))}
              className="rounded-[7px] bg-amber-50 px-2.5 py-1.5 text-[11.5px] font-semibold text-amber-600 hover:bg-amber-100 transition-colors"
            >
              MAX
            </button>
          </div>
          <div className="mb-3.5 min-h-[18px]">
            {error ? (
              <span className="text-xs text-rose-500">{error}</span>
            ) : amount ? (
              <span className="text-xs text-slate-400">
                Remaining balance after withdrawal: {formatNPR(remainingAfter)}
              </span>
            ) : (
              <span className="text-xs text-slate-400">Minimum withdrawal is {formatNPR(MIN_WITHDRAWAL)}</span>
            )}
          </div>

          {/* Account select */}
          <label className="mb-1.5 block text-xs text-slate-400">Send to</label>
          <div className="mb-[18px]">
            <AccountSelect
              accounts={accounts}
              selected={selectedAccount}
              onSelect={setSelectedAccount}
              onAddNew={() => setShowModal(true)}
            />
          </div>

          <button
            onClick={handleWithdraw}
            disabled={!canSubmit}
            className={`flex w-full items-center justify-center gap-2 rounded-[11px] py-[13px] text-[14.5px] font-semibold transition-colors ${
              canSubmit
                ? "bg-sky-600 text-white hover:bg-sky-700"
                : "cursor-not-allowed bg-slate-100 text-slate-400"
            }`}
          >
            <ArrowDownToLine size={16} />
            Withdraw {amount ? formatNPR(numericAmount) : ""}
          </button>

          <div className="mt-3 flex items-center justify-center gap-1.5">
            <ShieldCheck size={12} className="text-slate-400" />
            <span className="text-[11px] text-slate-400">
              Payouts are typically processed within 1–2 business days
            </span>
          </div>
        </motion.div>

        {/* History */}
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white hover:shadow-sm transition-all">
          <div className="px-5 pb-3 pt-4">
            <h2 className="text-[15px] font-semibold text-slate-700">Withdrawal history</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50">
                  {["Date", "Sent to", "Amount", "Reference", "Status"].map((h, i) => (
                    <th
                      key={h}
                      className={`px-5 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400 ${
                        i === 2 ? "text-right" : "text-left"
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((h, idx) => (
                  <motion.tr
                    key={h.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: idx * 0.03 }}
                    className="border-t border-slate-100"
                  >
                    <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-400">{h.date}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-700">
                      <div className="flex items-center gap-2">
                        {h.method === "Bank" ? (
                          <Landmark size={13} className="text-slate-400" />
                        ) : (
                          <Smartphone size={13} className="text-slate-400" />
                        )}
                        {h.detail}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[13px] font-semibold text-slate-800">
                      {formatNPR(h.amount)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-400">{h.ref}</td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${STATUS_STYLE[h.status]}`}>
                        {h.status}
                      </span>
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
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 z-[9999] -translate-x-1/2 rounded-xl border border-emerald-200 bg-white px-[18px] py-3 text-[13px] text-slate-700 shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}