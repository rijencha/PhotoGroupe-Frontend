import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Loader2,
  Calendar,
  MapPin,
  Wallet,
  FileText,
  Tag,
  Clock,
  ChevronLeft,
  Check,
} from "lucide-react";
import {
  buildEventPayload,
  createEvent,
  getEventTypes,
} from "../../../services/event";
import Dropdown from "../../../ui/Dropdown";

/* ---------- shared styles ---------- */
const FIELD =
  "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-black px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 " +
  "placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-colors duration-150 " +
  "focus:border-slate-900 dark:focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-sky-500 " +
  "hover:border-slate-300 dark:hover:border-slate-600";

const LABEL =
  "mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300";

const STEPS = [
  { id: 1, label: "Basics" },
  { id: 2, label: "Details" },
  { id: 3, label: "Schedule" },
];

const EventCreate = ({ onClose, onCreated }) => {
  const [eventTypes, setEventTypes] = useState({ standard: [], custom: [], all: [] });
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    type: "",
    title: "",
    description: "",
    location: "",
    budgetMin: "",
    budgetMax: "",
    eventDate: "",
    deadlineAt: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const titleInputRef = useRef(null);

  useEffect(() => {
    getEventTypes().then(setEventTypes).catch(console.error);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const setValue = (key) => (value) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validateStep = (s) => {
    if (s === 1) {
      if (!form.type) return "Select an event type to continue.";
      if (!form.title.trim()) return "Give your event a title.";
    }
    if (s === 3 && !form.eventDate) return "Choose a date for your event.";
    return null;
  };

  const next = () => {
    const err = validateStep(step);
    if (err) return setError(err);
    setError(null);
    setStep((s) => Math.min(3, s + 1));
  };

  const back = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async () => {
    const err = validateStep(1) || validateStep(3);
    if (err) {
      setError(err);
      return;
    }

    if (
      form.budgetMin &&
      form.budgetMax &&
      Number(form.budgetMin) > Number(form.budgetMax)
    ) {
      return setError("Minimum budget can't be higher than maximum.");
    }

    setError(null);
    setSubmitting(true);
    try {
      const payload = buildEventPayload(
        {
          ...form,
          budgetMin: form.budgetMin ? Number(form.budgetMin) : undefined,
          budgetMax: form.budgetMax ? Number(form.budgetMax) : undefined,
        },
        eventTypes
      );
      const created = await createEvent(payload);
      onCreated?.(created);
      onClose();
    } catch (err) {
      setError(err?.message ?? "Couldn't post your event. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Flat list of all event types, no Standard/Specialty grouping
  const typeOptions = eventTypes.all.map((t) => ({ value: t, label: t }));

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/50 px-0 sm:px-4 animate-in fade-in duration-150"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="relative w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white dark:bg-black border border-transparent dark:border-slate-700 shadow-xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-3 duration-200"
        style={{ maxHeight: "92vh" }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-create-heading"
      >
        {/* Header */}
        <div className="flex-shrink-0 border-b border-slate-100 dark:border-slate-800 px-6 py-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 id="event-create-heading" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Post an event
              </h2>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                Describe what you need — photographers will send quotes.
              </p>
            </div>
            <button
              onClick={onClose}
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          {/* Step indicator */}
          <div className="mt-5 flex items-center gap-2">
            {STEPS.map((s, i) => {
              const isDone = step > s.id;
              const isActive = step === s.id;
              return (
                <div key={s.id} className="flex flex-1 items-center gap-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-colors ${
                        isDone
                          ? "bg-sky-500 dark:bg-sky-600 text-white"
                          : isActive
                          ? "bg-sky-500 dark:bg-sky-600 text-white"
                          : "bg-sky-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {isDone ? <Check size={12} /> : s.id}
                    </div>
                    <span
                      className={`hidden sm:block text-xs font-medium ${
                        isActive ? "text-slate-900 dark:text-slate-100" : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`h-px flex-1 transition-colors ${
                        isDone ? "bg-sky-500 dark:bg-sky-600" : "bg-slate-150 dark:bg-slate-800"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className={LABEL}>
                  <Tag size={13} /> Event type
                </label>
                <Dropdown
                  value={form.type}
                  onChange={setValue("type")}
                  options={typeOptions}
                  loading={eventTypes.all.length === 0}
                  placeholder="Select a type…"
                />
              </div>

              <div>
                <label className={LABEL}>
                  <FileText size={13} /> Title
                </label>
                <input
                  ref={titleInputRef}
                  className={FIELD}
                  placeholder="e.g. Wedding at Dhulikhel"
                  value={form.title}
                  onChange={set("title")}
                />
                <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                  Short and specific — this is what photographers see first.
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className={LABEL}>
                  <FileText size={13} /> Description
                  <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
                </label>
                <textarea
                  className={`${FIELD} resize-none`}
                  rows={4}
                  placeholder="Guest count, theme, must-have shots…"
                  value={form.description}
                  onChange={set("description")}
                />
              </div>

              <div>
                <label className={LABEL}>
                  <MapPin size={13} /> Location
                  <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
                </label>
                <input
                  className={FIELD}
                  placeholder="Kathmandu"
                  value={form.location}
                  onChange={set("location")}
                />
              </div>

              <div>
                <label className={LABEL}>
                  <Wallet size={13} /> Budget range
                  <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400 dark:text-slate-500">
                      Rs.
                    </span>
                    <input
                      type="number"
                      inputMode="numeric"
                      className={`${FIELD} pl-9`}
                      placeholder="10,000"
                      value={form.budgetMin}
                      onChange={set("budgetMin")}
                    />
                  </div>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400 dark:text-slate-500">
                      Rs.
                    </span>
                    <input
                      type="number"
                      inputMode="numeric"
                      className={`${FIELD} pl-9`}
                      placeholder="50,000"
                      value={form.budgetMax}
                      onChange={set("budgetMax")}
                    />
                  </div>
                </div>
                <div className="mt-1 flex justify-between text-[11px] text-slate-400 dark:text-slate-500">
                  <span>Minimum</span>
                  <span>Maximum</span>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <label className={LABEL}>
                  <Calendar size={13} /> Event date
                </label>
                <input
                  type="datetime-local"
                  className={FIELD}
                  value={form.eventDate}
                  onChange={set("eventDate")}
                />
              </div>

              <div>
                <label className={LABEL}>
                  <Clock size={13} /> Quotes deadline
                  <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
                </label>
                <input
                  type="datetime-local"
                  className={FIELD}
                  value={form.deadlineAt}
                  onChange={set("deadlineAt")}
                />
                <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                  Photographers must submit quotes before this time.
                </p>
              </div>

              {/* Summary card */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Summary</p>
                <div className="mt-2.5 space-y-2 text-sm">
                  <Row label="Type" value={form.type || "—"} />
                  <Row label="Title" value={form.title || "—"} />
                  <Row label="Location" value={form.location || "—"} />
                  <Row
                    label="Budget"
                    value={
                      form.budgetMin || form.budgetMax
                        ? `Rs. ${form.budgetMin || "0"} – ${form.budgetMax || "—"}`
                        : "—"
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-shrink-0 items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 px-6 py-4">
          <button
            onClick={step === 1 ? onClose : back}
            className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {step > 1 && <ChevronLeft size={15} />}
            {step === 1 ? "Cancel" : "Back"}
          </button>

          {step < 3 ? (
            <button
              onClick={next}
              className="px-5 py-2.5 text-sm font-medium rounded-lg bg-sky-600 dark:bg-sky-600 text-white hover:bg-sky-700 dark:hover:bg-sky-500 transition-colors"
            >
              Continue
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors disabled:opacity-60 disabled:hover:bg-slate-900 dark:disabled:hover:bg-sky-600"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              {submitting ? "Posting…" : "Post event"}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

const Row = ({ label, value }) => (
  <div className="flex justify-between gap-3">
    <span className="text-slate-500 dark:text-slate-400">{label}</span>
    <span className="font-medium text-slate-800 dark:text-slate-200 text-right truncate max-w-[60%]">{value}</span>
  </div>
);

export default EventCreate;