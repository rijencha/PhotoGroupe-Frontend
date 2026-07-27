import { useState, useEffect } from "react";
import {
  HiOutlineX,
  HiOutlineCheck,
  HiOutlineCurrencyDollar,
  HiOutlineClock,
  HiOutlineTag,
  HiOutlinePaperAirplane,
} from "react-icons/hi";
import { getMyPackageTemplates, sendPackage } from "../../../services/packageService";


// ─── Type Badge ───────────────────────────────────────────────
const TypeBadge = ({ type }) => (
  <span
    className={`text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wide ${
      type === "PREMIUM"
        ? "bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-800"
        : "bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800"
    }`}
  >
    {type}
  </span>
);

const SendPackageModal = ({ booking, onClose, onSent }) => {
  const [templates, setTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [selected, setSelected] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      setLoadingTemplates(true);
      try {
        const data = await getMyPackageTemplates();
        setTemplates(data);
      } catch (err) {
        setError("Failed to load packages.");
      } finally {
        setLoadingTemplates(false);
      }
    };
    fetch();
  }, []);

  const handleSend = async () => {
    if (!selected) return;
    setSending(true);
    setError(null);
    try {
      const result = await sendPackage({
        bookingId: booking.id,
        templateId: selected.id,
      });
      onSent?.(result);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 dark:bg-black/70"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-black border border-transparent dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md mx-4 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">Send Package</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              To: <span className="font-medium text-slate-600 dark:text-slate-300">{booking.clientName}</span>
              {" · "}
              <span className="text-slate-500 dark:text-slate-400">{booking.eventTitle}</span>
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            <HiOutlineX className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        {/* Template list */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
          {loadingTemplates ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-xl" />
            ))
          ) : templates.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-500/10 flex items-center justify-center mx-auto mb-2">
                <HiOutlineTag className="w-4 h-4 text-sky-400 dark:text-sky-400" />
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-0.5">No packages yet</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Create packages first from the Packages page.</p>
            </div>
          ) : (
            templates.map((pkg) => {
              const isSelected = selected?.id === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelected(pkg)}
                  className={`w-full text-left rounded-xl border p-4 transition-all ${
                    isSelected
                      ? "border-sky-400 dark:border-sky-500 bg-sky-50 dark:bg-sky-500/10 ring-1 ring-sky-300 dark:ring-sky-700"
                      : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-900"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-sky-500 flex items-center justify-center flex-shrink-0">
                          <HiOutlineCheck className="w-2.5 h-2.5 text-white" />
                        </div>
                      )}
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{pkg.name}</p>
                    </div>
                    <TypeBadge type={pkg.packageType} />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-2">{pkg.description}</p>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
                      <HiOutlineCurrencyDollar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      NPR {Number(pkg.price).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <HiOutlineClock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      {pkg.deliveryDays} days delivery
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          {selected && (
            <div className="bg-slate-50 dark:bg-slate-900 rounded-xl px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">Selected</span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {selected.name} · NPR {Number(selected.price).toLocaleString()}
              </span>
            </div>
          )}

          {error && (
            <p className="text-xs text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-900 rounded-xl px-4 py-2.5">
              {error}
            </p>
          )}

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={!selected || sending}
              className="flex-1 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-white text-sm font-medium transition flex items-center justify-center gap-1.5"
            >
              <HiOutlinePaperAirplane className="w-4 h-4 rotate-90" />
              {sending ? "Sending…" : "Send to Client"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SendPackageModal;