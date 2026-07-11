import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Camera, Download, Printer } from "lucide-react";
import { StatusStamp } from "./Withdrawal";

function Row({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-neutral-500">{label}</span>
      <span
        className={`text-sm ${
          strong ? "font-serif font-semibold text-neutral-900" : "font-mono text-neutral-700"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

/**
 * ReceiptDetail — a ticket-stub style receipt for a single withdrawal or payslip.
 * Rendered via createPortal so it always sits above transformed ancestors.
 *
 * props:
 *  - receipt: the selected item (withdrawal or payslip object)
 *  - type: "withdrawal" | "payslip"
 *  - onClose: () => void
 */
export default function ReceiptDetail({ receipt, type, onClose }) {
  if (!receipt) return null;

  const isWithdrawal = type === "withdrawal";

  return createPortal(
    <AnimatePresence>
      <motion.div
        key="receipt-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-neutral-900/55 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          key="receipt-card"
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-sm"
        >
          <div className="relative overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5">
            {/* Header */}
            <div className="relative bg-neutral-900 px-6 pt-6 pb-9 text-white">
              <button
                onClick={onClose}
                className="absolute right-4 top-4 rounded-full p-1.5 text-neutral-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close receipt"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2 text-amber-400">
                <Camera className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.22em]">PhotoGroupe</span>
              </div>
              <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-neutral-400">
                {isWithdrawal ? "Withdrawal receipt" : "Payslip"}
              </p>
              <p className="mt-1 font-serif text-4xl font-semibold tabular-nums">
                Rs {receipt.amount.toLocaleString()}
              </p>
              <div className="mt-3">
                <StatusStamp status={receipt.status} />
              </div>
            </div>

            {/* Perforated tear edge */}
            <div className="relative h-6 bg-neutral-900">
              <svg
                className="absolute inset-x-0 top-0 h-6 w-full text-white"
                preserveAspectRatio="none"
                viewBox="0 0 400 24"
              >
                <path
                  d="M0,0 L400,0 L400,24 Q380,4 360,24 Q340,4 320,24 Q300,4 280,24 Q260,4 240,24 Q220,4 200,24 Q180,4 160,24 Q140,4 120,24 Q100,4 80,24 Q60,4 40,24 Q20,4 0,24 Z"
                  fill="currentColor"
                />
              </svg>
            </div>

            {/* Details */}
            <div className="px-6 pb-6 pt-4">
              <p className="mb-1 text-[11px] uppercase tracking-widest text-neutral-400">Reference</p>
              <p className="mb-4 font-mono text-sm font-semibold text-neutral-800">{receipt.reference}</p>

              <div className="divide-y divide-dashed divide-neutral-200">
                <Row label="Date" value={receipt.date} />
                {isWithdrawal ? (
                  <>
                    <Row label="Method" value={receipt.method} />
                    <Row label="Account" value={receipt.account} />
                    <Row label="Requested" value={`Rs ${receipt.amount.toLocaleString()}`} />
                    <Row label="Processing fee" value={`Rs ${receipt.fee.toLocaleString()}`} />
                    <Row label="Amount credited" value={`Rs ${(receipt.amount - receipt.fee).toLocaleString()}`} strong />
                  </>
                ) : (
                  <>
                    <Row label="Pay period" value={receipt.period} />
                    <Row label="Bookings" value={`${receipt.bookings} completed`} />
                    <Row label="Workshops" value={`${receipt.workshops} completed`} />
                    <Row label="Gross earnings" value={`Rs ${receipt.gross.toLocaleString()}`} />
                    <Row label="Platform commission (12%)" value={`− Rs ${receipt.commission.toLocaleString()}`} />
                    <Row label="Net payout" value={`Rs ${receipt.amount.toLocaleString()}`} strong />
                  </>
                )}
              </div>

              <div className="mt-5 flex gap-2">
                <button className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800">
                  <Download className="h-4 w-4" />
                  Download
                </button>
                <button className="flex items-center justify-center gap-2 rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50">
                  <Printer className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-center text-[11px] text-neutral-400">
                This is a static preview receipt · not connected to payment data
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}