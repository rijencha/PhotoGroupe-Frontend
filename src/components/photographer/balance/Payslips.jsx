import { motion } from "framer-motion";
import { FileText, ChevronRight, Camera, GraduationCap } from "lucide-react";
import { StatusStamp } from "./Withdrawal";

export const PAYSLIPS = [
  {
    id: "ps-jun26",
    reference: "PS-2026-06",
    date: "Jun 30, 2026",
    period: "June 2026",
    bookings: 7,
    workshops: 2,
    gross: 52000,
    commission: 6240,
    amount: 45760,
    status: "PAID",
  },
  {
    id: "ps-may26",
    reference: "PS-2026-05",
    date: "May 31, 2026",
    period: "May 2026",
    bookings: 5,
    workshops: 1,
    gross: 38500,
    commission: 4620,
    amount: 33880,
    status: "PAID",
  },
  {
    id: "ps-apr26",
    reference: "PS-2026-04",
    date: "Apr 30, 2026",
    period: "April 2026",
    bookings: 9,
    workshops: 0,
    gross: 61000,
    commission: 7320,
    amount: 53680,
    status: "PAID",
  },
  {
    id: "ps-mar26",
    reference: "PS-2026-03",
    date: "Mar 31, 2026",
    period: "March 2026",
    bookings: 4,
    workshops: 3,
    gross: 44500,
    commission: 5340,
    amount: 39160,
    status: "PENDING",
  },
];

/**
 * Payslip — ledger-style monthly payslip list, visually paired with Withdrawal.
 * props:
 *  - data: array of payslip objects (defaults to PAYSLIPS)
 *  - onSelect: (item) => void, called when a row is clicked
 */
export default function Payslip({ data = PAYSLIPS, onSelect }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
      <div className="flex items-center justify-between border-b border-dashed border-neutral-200 px-5 py-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-700">Ledger</p>
          <h3 className="mt-0.5 text-sm font-semibold text-neutral-900">Payslips</h3>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900">
          <FileText className="h-3.5 w-3.5 text-amber-400" />
        </div>
      </div>

      <ul className="divide-y divide-dashed divide-neutral-150">
        {data.map((item, i) => (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
          >
            <button
              onClick={() => onSelect?.(item)}
              className="group flex w-full items-center gap-3.5 px-5 py-3.5 text-left transition hover:bg-amber-50/40"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 ring-1 ring-amber-100 transition group-hover:ring-amber-300">
                <span className="font-mono text-[10px] font-bold text-amber-700">
                  {item.period.slice(0, 3).toUpperCase()}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-medium text-neutral-900">{item.period}</p>
                  <StatusStamp status={item.status} />
                </div>
                <div className="mt-0.5 flex items-center gap-2.5 font-mono text-[11px] text-neutral-400">
                  <span className="inline-flex items-center gap-1">
                    <Camera className="h-3 w-3" /> {item.bookings}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GraduationCap className="h-3 w-3" /> {item.workshops}
                  </span>
                  <span className="truncate">{item.reference}</span>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="font-serif text-[15px] font-semibold tabular-nums text-neutral-900">
                  Rs {item.amount.toLocaleString()}
                </p>
                <p className="text-[10px] uppercase tracking-wide text-neutral-400">net</p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-amber-600" />
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}