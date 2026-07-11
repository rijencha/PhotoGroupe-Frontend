import { useState, useRef, useEffect } from "react";
import { ChevronDown, Users, CheckCircle2, Clock3, XCircle } from "lucide-react";

const FILTER_OPTIONS = [
  { key: "ALL", label: "All participants", icon: Users, color: "text-slate-600", hover: "hover:bg-slate-50" },
  { key: "CONFIRMED", label: "Confirmed", icon: CheckCircle2, color: "text-emerald-600", hover: "hover:bg-emerald-50" },
  { key: "PENDING_PAYMENT", label: "Pending payment", icon: Clock3, color: "text-amber-600", hover: "hover:bg-amber-50" },
  { key: "CANCELLED", label: "Cancelled", icon: XCircle, color: "text-rose-600", hover: "hover:bg-rose-50" },
];

const StatusFilterSelect = ({ value, onChange, counts }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const active = FILTER_OPTIONS.find((o) => o.key === value) || FILTER_OPTIONS[0];
  const ActiveIcon = active.icon;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 pl-3 pr-2.5 py-2 text-sm font-medium border border-slate-200 rounded-xl bg-white transition-colors ${active.color} hover:bg-slate-50`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${active.dot}`} />
        <ActiveIcon className="w-3.5 h-3.5" />
        {active.label}
        <span className="text-slate-400 font-normal">({counts[active.key] ?? 0})</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1.5 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-20">
          {FILTER_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isActive = opt.key === value;
            return (
              <button
                key={opt.key}
                onClick={() => { onChange(opt.key); setOpen(false); }}
                className={`flex items-center gap-2.5 w-full px-3 py-2 text-sm text-left transition-colors ${opt.hover} ${
                  isActive ? `${opt.color} font-medium` : "text-slate-600"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${opt.dot}`} />
                <Icon className={`w-3.5 h-3.5 ${isActive ? opt.color : "text-slate-400"}`} />
                <span className="flex-1">{opt.label}</span>
                <span className="text-xs text-slate-400">{counts[opt.key] ?? 0}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StatusFilterSelect;