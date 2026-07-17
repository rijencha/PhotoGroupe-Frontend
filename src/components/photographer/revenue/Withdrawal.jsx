import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDownToLine, ShieldCheck, Landmark, Smartphone,
  Plus, X, ChevronDown, Check, Wallet, Loader2, Receipt,
} from "lucide-react";
import ReceiptModal from "./ReceiptModal";
import {
  getBalance,
  getPayoutAccounts,
  addPayoutAccount,
  deletePayoutAccount,
  requestWithdrawal,
  getMyWithdrawals,
  getWithdrawalReceipt,
  downloadWithdrawalReceipt,
} from "../../../services/withdrawalService";
// ── Helpers ────────────────────────────────────────────────────────────────

function formatNPR(n) {
  return "Rs " + Number(n ?? 0).toLocaleString("en-IN");
}
function maskEsewa(id) {
  if (!id || id.length <= 4) return id;
  return id.slice(0, 2) + "••••••" + id.slice(-2);
}
function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Adapts backend PayoutAccountResponse -> the shape this UI expects.
function mapAccount(a) {
  const isBank = a.type === "BANK";
  return {
    id: a.id,
    type: isBank ? "bank" : "esewa",
    label: a.label,          // e.g. "NIC Asia Bank" or "eSewa"
    detail: a.maskedDetail,  // e.g. "•••• 9012" or "98••••••78"
    holder: a.holderName,
    isDefault: a.isDefault,
  };
}

// Adapts backend WithdrawalResponse -> the shape this UI expects.
function mapWithdrawal(w) {
  const account = w.account ?? {};
  const isBank = (account.type ?? "").toUpperCase() === "BANK";
  return {
    id: w.id,
    date: formatDate(w.requestedAt),
    method: isBank ? "Bank" : "eSewa",
    detail: account.label
      ? `${account.label} ${account.maskedDetail ?? ""}`.trim()
      : "—",
    holderName: account.holderName ?? "—",
    amount: w.amount,
    status: capitalize(w.status),
    ref: w.reference ?? "—",
  };
}

function capitalize(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

// ── Sub-components ────────────────────────────────────────────────────────

function Field({ label, value, onChange, placeholder }) {
  return (
    <div className="mb-3.5">
      <label className="mb-1.5 block text-xs text-slate-400 dark:text-gray-500">{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full rounded-[9px] border border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-white/5 px-3 py-2.5 text-[13.5px] text-slate-700 dark:text-gray-100 outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:bg-white dark:focus:bg-black transition-colors placeholder:text-slate-400 dark:placeholder:text-gray-600"
      />
    </div>
  );
}

function AddAccountModal({ onClose, onSave, saving }) {
  const [method, setMethod]               = useState("bank");
  const [holder, setHolder]               = useState("");
  const [bankName, setBankName]           = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [esewaId, setEsewaId]             = useState("");
  const [error, setError]                 = useState("");

  const canSave = holder.trim().length > 1 &&
    (method === "bank" ? bankName.trim().length > 1 && accountNumber.trim().length >= 6 : esewaId.trim().length >= 6);

  const handleSave = async () => {
    if (!canSave || saving) return;
    setError("");
    try {
      await onSave({
        type: method === "bank" ? "BANK" : "ESEWA",
        holderName: holder,
        bankName: method === "bank" ? bankName : undefined,
        accountNumber: method === "bank" ? accountNumber : undefined,
        esewaId: method === "esewa" ? esewaId : undefined,
      });
    } catch (err) {
      setError(err.message || "Failed to add account");
    }
  };

  return createPortal(
    <div onClick={onClose} className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/40 dark:bg-black/70 backdrop-blur-[2px] p-4">
      <motion.div initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.15 }} onClick={e => e.stopPropagation()}
        className="w-full max-w-[420px] rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black p-[22px] shadow-xl dark:shadow-black/40"
      >
        <div className="mb-[18px] flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-700 dark:text-gray-100">Add payout account</h3>
          <button onClick={onClose} className="p-1 text-slate-400 dark:text-gray-500 hover:text-slate-600 dark:hover:text-gray-300 transition-colors"><X size={16} /></button>
        </div>
        <div className="mb-4 flex gap-2">
          {[{ key: "bank", label: "Bank account", Icon: Landmark }, { key: "esewa", label: "eSewa", Icon: Smartphone }].map(opt => (
            <button key={opt.key} onClick={() => setMethod(opt.key)}
              className={`flex flex-1 items-center justify-center gap-[7px] rounded-[10px] border py-2.5 text-[13px] font-medium transition-colors ${method === opt.key ? "border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400" : "border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-white/5 text-slate-400 dark:text-gray-500 hover:bg-slate-100 dark:hover:bg-white/10"}`}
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
        {error && <p className="mb-3 text-xs text-rose-500 dark:text-rose-400">{error}</p>}
        <button onClick={handleSave} disabled={!canSave || saving}
          className={`mt-1.5 flex w-full items-center justify-center gap-2 rounded-[10px] py-[11px] text-[13.5px] font-semibold transition-colors ${canSave && !saving ? "bg-sky-600 text-white hover:bg-sky-700" : "cursor-not-allowed bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-gray-600"}`}
        >
          {saving ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : "Save account"}
        </button>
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
        className="flex w-full items-center justify-between rounded-xl border border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-white/5 px-3.5 py-[11px] hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          {current ? (
            <>
              {current.type === "bank" ? <Landmark size={15} className="text-amber-500" /> : <Smartphone size={15} className="text-amber-500" />}
              <span className="text-[13.5px] text-slate-700 dark:text-gray-100">{current.label} · {current.detail}</span>
            </>
          ) : <span className="text-[13.5px] text-slate-400 dark:text-gray-500">Select a payout account</span>}
        </div>
        <ChevronDown size={14} className={`text-slate-400 dark:text-gray-500 transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-20 overflow-hidden rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-black shadow-lg dark:shadow-black/40">
          {accounts.map(a => (
            <div key={a.id} onClick={() => { onSelect(a.id); setOpen(false); }}
              className={`flex items-center justify-between px-3.5 py-2.5 text-[13.5px] cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5 ${a.id === selected ? "text-sky-600 dark:text-sky-400 font-medium" : "text-slate-700 dark:text-gray-200"}`}
            >
              <span className="flex items-center gap-2.5">
                {a.type === "bank" ? <Landmark size={14} /> : <Smartphone size={14} />}
                {a.label} · {a.detail}
              </span>
              {a.id === selected && <Check size={13} />}
            </div>
          ))}
          {accounts.length === 0 && (
            <div className="px-3.5 py-3 text-[13px] text-slate-400 dark:text-gray-500">No accounts yet</div>
          )}
          <div onClick={() => { setOpen(false); onAddNew(); }}
            className="flex items-center gap-2 border-t border-slate-100 dark:border-gray-800 px-3.5 py-2.5 text-[13px] text-sky-600 dark:text-sky-400 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5"
          >
            <Plus size={14} /> Add new account
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main tab component ────────────────────────────────────────────────────

export default function Withdrawal() {
  // Data state
  const [balance, setBalance]             = useState({ availableBalance: 0, reserved: 0, minWithdrawal: 1000 });
  const [accounts, setAccounts]           = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [history, setHistory]             = useState([]);

  // UI state
  const [amount, setAmount]               = useState("");
  const [showModal, setShowModal]         = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);
  const [toast, setToast]                 = useState(null);
  const [error, setError]                 = useState("");
  const [loading, setLoading]             = useState(true);
  const [submitting, setSubmitting]       = useState(false);

  const [activeReceipt, setActiveReceipt] = useState(null); // full detail loaded from backend
  const [receiptLoadingId, setReceiptLoadingId] = useState(null);
  const [downloadingIds, setDownloadingIds] = useState(() => new Set());

  const AVAILABLE_BALANCE = balance.availableBalance ?? 0;
  const MIN_WITHDRAWAL    = balance.minWithdrawal ?? 1000;

  const numericAmount = Number(amount || 0);
  const amountError = amount === "" ? null
    : numericAmount < MIN_WITHDRAWAL  ? `Minimum withdrawal is ${formatNPR(MIN_WITHDRAWAL)}`
    : numericAmount > AVAILABLE_BALANCE ? "Amount exceeds available balance"
    : null;

  const canSubmit = numericAmount > 0 && !amountError && selectedAccount && !submitting;
  const remainingAfter = Math.max(AVAILABLE_BALANCE - numericAmount, 0);

  // ── Initial load ──────────────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [balanceRes, accountsRes, withdrawalsRes] = await Promise.all([
        getBalance(),
        getPayoutAccounts(),
        getMyWithdrawals({ page: 0, size: 20 }),
      ]);

      setBalance(balanceRes ?? {});

      const mappedAccounts = (accountsRes ?? []).map(mapAccount);
      setAccounts(mappedAccounts);
      setSelectedAccount(prev => prev ?? mappedAccounts.find(a => a.isDefault)?.id ?? mappedAccounts[0]?.id ?? null);

      const withdrawalContent = withdrawalsRes?.content ?? withdrawalsRes ?? [];
      setHistory(withdrawalContent.map(mapWithdrawal));
    } catch (err) {
      setError(err.message || "Failed to load withdrawal data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // ── Accounts ──────────────────────────────────────────────────────────
  const handleAddAccount = async (payload) => {
    setSavingAccount(true);
    try {
      const created = await addPayoutAccount(payload);
      const mapped = mapAccount(created);
      setAccounts(prev => [...prev, mapped]);
      setSelectedAccount(mapped.id);
      setShowModal(false);
    } finally {
      setSavingAccount(false);
    }
  };

  const handleDeleteAccount = async (accountId) => {
    try {
      await deletePayoutAccount(accountId);
      setAccounts(prev => prev.filter(a => a.id !== accountId));
      if (selectedAccount === accountId) {
        setSelectedAccount(accounts.find(a => a.id !== accountId)?.id ?? null);
      }
    } catch (err) {
      setToast(err.message || "Could not remove account");
      setTimeout(() => setToast(null), 3000);
    }
  };

  // ── Withdraw ──────────────────────────────────────────────────────────
  const handleWithdraw = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const created = await requestWithdrawal({ amount: numericAmount, payoutAccountId: selectedAccount });
      setHistory(prev => [mapWithdrawal(created), ...prev]);
      setAmount("");
      setToast(`Withdrawal request for ${formatNPR(numericAmount)} submitted`);
      // Refresh balance since a pending amount now reduces availability
      getBalance().then(setBalance).catch(() => {});
    } catch (err) {
      setToast(err.message || "Withdrawal request failed");
    } finally {
      setSubmitting(false);
      setTimeout(() => setToast(null), 3500);
    }
  };

  // ── Receipt viewing (detail modal) ───────────────────────────────────
  const openReceipt = async (h) => {
    setReceiptLoadingId(h.id);
    try {
      const detail = await getWithdrawalReceipt(h.id);
      const acc = detail.account ?? {};
      setActiveReceipt({
        id: detail.id ?? h.id,
        date: formatDate(detail.requestedAt) ?? h.date,
        method: (acc.type ?? "").toUpperCase() === "BANK" ? "Bank" : "eSewa",
        detail: [acc.label, acc.maskedDetail].filter(Boolean).join(" ") || h.detail,
        holderName: acc.holderName ?? h.holderName ?? "—",
        amount: detail.amount ?? h.amount,
        status: capitalize(detail.status) ?? h.status,
        ref: detail.reference ?? h.ref,
      });
    } catch (err) {
      // Fall back to the row data we already have if the detail call fails
      setActiveReceipt(h);
    } finally {
      setReceiptLoadingId(null);
    }
  };

  // ── Receipt downloading (row action) ─────────────────────────────────
  const setRowDownloading = (id, on) => {
    setDownloadingIds((prev) => {
      const next = new Set(prev);
      on ? next.add(id) : next.delete(id);
      return next;
    });
  };

  const handleRowDownload = async (h) => {
    if (downloadingIds.has(h.id)) return;
    setRowDownloading(h.id, true);
    try {
      await downloadWithdrawalReceipt(h.id);
    } catch (err) {
      setToast(err.message || "Could not download receipt");
      setTimeout(() => setToast(null), 3000);
    } finally {
      setRowDownloading(h.id, false);
    }
  };

  const WD_STATUS_STYLE = {
    Completed:  "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40",
    Processing: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40",
    Pending:    "text-slate-500 dark:text-gray-400 bg-slate-100 dark:bg-white/5",
    Failed:     "text-rose-500 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 size={24} className="animate-spin text-slate-400 dark:text-gray-500" />
      </div>
    );
  }

  return (
    <div className="relative">
      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-[13px] text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">

        {/* Withdraw card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
          className="lg:sticky lg:top-4 rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black px-[26px] py-6 hover:shadow-sm transition-all"
        >
          <div className="mb-2 flex items-center gap-2">
            <Wallet size={15} className="text-amber-500" />
            <span className="text-[12.5px] text-slate-400 dark:text-gray-500">Available balance</span>
          </div>
          <div className="mb-[22px] font-mono text-[34px] font-semibold text-slate-800 dark:text-gray-100">{formatNPR(AVAILABLE_BALANCE)}</div>

          <label className="mb-1.5 block text-xs text-slate-400 dark:text-gray-500">Amount to withdraw</label>
          <div className={`mb-1.5 flex items-center rounded-[10px] border bg-slate-50 dark:bg-white/5 px-3.5 ${amountError ? "border-rose-400 dark:border-rose-700" : "border-slate-200 dark:border-gray-800"}`}>
            <span className="mr-1.5 font-mono text-base text-slate-400 dark:text-gray-500">Rs</span>
            <input value={amount} onChange={e => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder="0"
              className="flex-1 bg-transparent py-2.5 font-mono text-xl text-slate-800 dark:text-gray-100 outline-none"
            />
            <button onClick={() => setAmount(String(AVAILABLE_BALANCE))}
              className="rounded-[7px] bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1.5 text-[11.5px] font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-950/60 transition-colors"
            >MAX</button>
          </div>
          <div className="mb-3.5 min-h-[18px]">
            {amountError ? (
              <span className="text-xs text-rose-500 dark:text-rose-400">{amountError}</span>
            ) : amount ? (
              <span className="text-xs text-slate-400 dark:text-gray-500">Remaining balance after withdrawal: {formatNPR(remainingAfter)}</span>
            ) : (
              <span className="text-xs text-slate-400 dark:text-gray-500">Minimum withdrawal is {formatNPR(MIN_WITHDRAWAL)}</span>
            )}
          </div>

          <label className="mb-1.5 block text-xs text-slate-400 dark:text-gray-500">Send to</label>
          <div className="mb-[18px]">
            <AccountSelect accounts={accounts} selected={selectedAccount} onSelect={setSelectedAccount} onAddNew={() => setShowModal(true)} />
          </div>

          <button onClick={handleWithdraw} disabled={!canSubmit}
            className={`flex w-full items-center justify-center gap-2 rounded-[11px] py-[13px] text-[14.5px] font-semibold transition-colors ${canSubmit ? "bg-sky-600 text-white hover:bg-sky-700" : "cursor-not-allowed bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-gray-600"}`}
          >
            {submitting ? (
              <><Loader2 size={16} className="animate-spin" /> Submitting…</>
            ) : (
              <><ArrowDownToLine size={16} /> Withdraw {amount ? formatNPR(numericAmount) : ""}</>
            )}
          </button>

          <div className="mt-3 flex items-center justify-center gap-1.5">
            <ShieldCheck size={12} className="text-slate-400 dark:text-gray-500" />
            <span className="text-[11px] text-slate-400 dark:text-gray-500">Payouts are typically processed within 1–2 business days</span>
          </div>
        </motion.div>

        {/* Withdrawal history */}
        <div className="overflow-hidden rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black hover:shadow-sm transition-all">
          <div className="px-5 pb-3 pt-4">
            <h2 className="text-[15px] font-semibold text-slate-700 dark:text-gray-100">Withdrawal history</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/5">
                  {["Date", "Sent to", "Amount", "Reference", "Status", ""].map((h, i) => (
                    <th key={h || "actions"} className={`px-5 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-gray-500 ${i === 2 ? "text-right" : "text-left"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((h, idx) => {
                  const isRowDownloading = downloadingIds.has(h.id);
                  const isRowLoadingReceipt = receiptLoadingId === h.id;
                  return (
                    <motion.tr key={h.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ duration: 0.2, delay: idx * 0.03 }}
                      className="border-t border-slate-100 dark:border-gray-800 hover:bg-slate-50/60 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                      onClick={() => openReceipt(h)}
                    >
                      <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-400 dark:text-gray-500">{h.date}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-700 dark:text-gray-200">
                        <div className="flex items-center gap-2">
                          {h.method === "Bank" ? <Landmark size={13} className="text-slate-400 dark:text-gray-500 shrink-0" /> : <Smartphone size={13} className="text-slate-400 dark:text-gray-500 shrink-0" />}
                          <div className="flex flex-col leading-tight">
                            <span>{h.detail}</span>
                            <span className="text-[11px] text-slate-400 dark:text-gray-500">{h.holderName}</span>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[13px] font-semibold text-slate-800 dark:text-gray-100">{formatNPR(h.amount)}</td>
                      <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-400 dark:text-gray-500">{h.ref}</td>
                      <td className="whitespace-nowrap px-5 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${WD_STATUS_STYLE[h.status] ?? ""}`}>{h.status}</span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRowDownload(h); }}
                          disabled={isRowDownloading}
                          title="Download receipt"
                          className="p-1.5 rounded-lg text-slate-400 dark:text-gray-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30 transition-colors disabled:opacity-50"
                        >
                          {isRowDownloading || isRowLoadingReceipt ? <Loader2 size={14} className="animate-spin" /> : <Receipt size={14} />}
                        </button>
                      </td>
                    </motion.tr>
                  );
                })}
                {history.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-7 text-center text-[13px] text-slate-400 dark:text-gray-500">No withdrawals yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <AddAccountModal
          onClose={() => setShowModal(false)}
          onSave={handleAddAccount}
          saving={savingAccount}
        />
      )}

      {activeReceipt && (
        <ReceiptModal receipt={activeReceipt} type="withdrawal" onClose={() => setActiveReceipt(null)} />
      )}

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 z-[9999] -translate-x-1/2 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-white dark:bg-black px-[18px] py-3 text-[13px] text-slate-700 dark:text-gray-200 shadow-lg dark:shadow-black/40"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}