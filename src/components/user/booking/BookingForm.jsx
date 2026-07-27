import { useState, useEffect } from "react";
import { createBooking } from "../../../services/booking";
import { getPhotographerById, getSkillsByUserId } from "../../../services/user";
import { getRestrictionsOn, RESTRICTION_TYPES } from "../../../services/restrictService"; // adjust path to match your project

const STD_EVENT_TYPES = [
  "WEDDING", "BIRTHDAY", "CORPORATE", "GRADUATION",
  "ENGAGEMENT", "CONCERT", "SPORTS",
];

function cap(str) {
  if (!str) return "";
  return str.charAt(0) + str.slice(1).toLowerCase();
}

export default function BookingForm({ photographer, onSuccess, onCancel }) {
  const [customTypes, setCustomTypes] = useState([]);
  const [loadingSkills, setLoadingSkills] = useState(true);

  const [selected, setSelected] = useState(null); // { value, kind: 'std'|'custom' }
  const [customInput, setCustomInput] = useState("");

  const [form, setForm] = useState({
    eventTitle: "",
    eventDate: "",
    eventTime: "",
    location: "",
    durationHours: "",
    price: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [photographerData, setPhotographerData] = useState(photographer);

  // ── Restriction check ────────────────────────────────────────────────
  const [checkingRestriction, setCheckingRestriction] = useState(true);
  const [isRestricted, setIsRestricted] = useState(false);

  useEffect(() => {
    if (!photographer?.id) return;
    setCheckingRestriction(true);
    getRestrictionsOn(photographer.id)
      .then((res) => {
        const types = res?.restrictedTypes ?? [];
        setIsRestricted(types.includes(RESTRICTION_TYPES.BOOKING));
      })
      .catch(() => setIsRestricted(false)) // fail open — don't block booking on a network hiccup
      .finally(() => setCheckingRestriction(false));
  }, [photographer?.id]);

  useEffect(() => {
    if (!photographer?.id) return;
    getPhotographerById(photographer.id)
        .then(setPhotographerData)
        .catch(() => {}); // fallback to passed prop
    }, [photographer?.id]);

  useEffect(() => {
    if (!photographer?.id) return;
    setLoadingSkills(true);
    getSkillsByUserId(photographer.id)
      .then((skills) => {
        const types = Array.isArray(skills)
          ? skills
              .map((s) =>
                typeof s === "string"
                  ? s.toUpperCase()
                  : (s.customType || s.name || s.type || "").toUpperCase()
              )
              .filter(Boolean)
          : [];
        setCustomTypes(types);
      })
      .catch(() => setCustomTypes([]))
      .finally(() => setLoadingSkills(false));
  }, [photographer?.id]);

  // Auto-close 2s after success
  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => onCancel?.(), 2000);
    return () => clearTimeout(t);
  }, [success]);

  if (!photographer?.id) return null;

  function handleField(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function pick(value, kind) {
    setSelected((prev) =>
      prev?.value === value && prev?.kind === kind ? null : { value, kind }
    );
  }

  function addCustom() {
    const val = customInput.trim().toUpperCase();
    if (!val) return;
    if (!customTypes.includes(val)) setCustomTypes((prev) => [...prev, val]);
    setCustomInput("");
    setSelected({ value: val, kind: "custom" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError(null);

    if (isRestricted) {
      setSubmitError("You've been restricted from booking this photographer.");
      return;
    }

    if (!selected) {
      setSubmitError("Please select an event type.");
      return;
    }

    const payload = {
      photographerId: photographerData.id,
      eventTitle: form.eventTitle.trim(),
      eventDate: form.eventDate && form.eventTime
        ? `${form.eventDate}T${form.eventTime}`
        : form.eventDate,
      location: form.location.trim(),
      durationHours: Number(form.durationHours),
      price: Number(form.price),
      ...(selected.kind === "std"
        ? { eventType: selected.value }
        : { customEventType: selected.value }),
    };

    setSubmitting(true);
    try {
      const result = await createBooking(payload);
      setSuccess(true);
      onSuccess?.(result);
    } catch (err) {
      setSubmitError(err.message || "Booking failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // ── Success screen ──────────────────────────────────────────────
  if (success) {
    return (
      <div className="px-6 sm:px-10 pb-10 pt-6 font-sans">
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center gap-3">
          <div className="mb-2">
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
              <circle cx="18" cy="18" r="18" fill="#22c55e" />
              <polyline
                points="10,19 16,25 26,13"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          </div>
          <p className="m-0 text-lg font-semibold text-green-700 dark:text-green-400">
            Booking request sent!
          </p>
          <p className="m-0 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            We've notified <strong>{photographerData.name ?? "the photographer"}</strong>.<br />
            You'll get a confirmation once they accept.
          </p>
          <p className="mt-2 mb-0 text-xs text-slate-400 dark:text-slate-500">Closing in a moment…</p>
        </div>
      </div>
    );
  }

  // ── Restricted state ──────────────────────────────────────────────
  if (checkingRestriction) {
    return (
      <div className="px-6 sm:px-10 pb-10 pt-6 font-sans">
        <div className="flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-slate-300 dark:border-slate-600 border-t-sky-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (isRestricted) {
    return (
      <div className="px-6 sm:px-10 pb-10 pt-6 font-sans">
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center gap-3">
          <div className="mb-2">
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
              <circle cx="18" cy="18" r="18" fill="#f43f5e" />
              <line x1="12" y1="12" x2="24" y2="24" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="24" y1="12" x2="12" y2="24" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <p className="m-0 text-lg font-semibold text-rose-600 dark:text-rose-400">
            You've been restricted from booking this photographer
          </p>
          <p className="m-0 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {photographerData.name ?? "This photographer"} has restricted you from sending booking requests.
          </p>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="mt-3 px-5 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-lg text-[15px] cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              Close
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── Form ────────────────────────────────────────────────────────
  return (
    <div className="px-6 sm:px-10 pb-10 pt-6 font-sans dark:bg-black">

      {/* Photographer strip */}
      <div className="flex items-center gap-3 mb-3.5">
        {photographerData.avatarUrl ? (
            <img src={photographerData.avatarUrl} alt={photographerData.name} className="w-[55px] h-[55px] rounded object-cover flex-shrink-0" />
        ) : (
            <div className="w-12 h-12 rounded-[10px] bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 font-semibold text-[15px] flex items-center justify-center flex-shrink-0">
              {photographerData.avatar ?? "?"}
            </div>
        )}
        <div>
            <p className="m-0 font-semibold text-[15px] text-slate-900 dark:text-slate-100">{photographerData.name}</p>
            <p className="mt-0.5 mb-0 text-[13px] text-slate-500 dark:text-slate-400">
            ⭐ {photographerData.rating > 0 ? photographerData.rating.toFixed(1) : "—"} · {photographerData.reviews} reviews
            </p>
            {photographerData.address && (
            <p className="mt-0.5 mb-0 text-[13px] text-slate-500 dark:text-slate-400">
                📍 {photographerData.address}
            </p>
            )}
        </div>
    </div>

      <div className="h-px bg-slate-100 dark:bg-slate-800 my-3.5" />

      <form onSubmit={handleSubmit}>

        {/* Event title */}
        <Field label="Event title">
          <input
            name="eventTitle"
            value={form.eventTitle}
            onChange={handleField}
            placeholder="e.g. Rai family wedding"
            required
            className="w-full box-border px-2.5 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </Field>

        {/* Event type block */}
        <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-3.5 mb-4 bg-slate-50 dark:bg-slate-800/60">

          <SectionLabel>Standard event types</SectionLabel>
          <div className="flex flex-wrap gap-1.5 mb-1">
            {STD_EVENT_TYPES.map((t) => (
              <Chip
                key={t}
                label={cap(t)}
                active={selected?.value === t && selected?.kind === "std"}
                kind="std"
                onClick={() => pick(t, "std")}
              />
            ))}
          </div>

          <div className="h-px bg-slate-100 dark:bg-slate-800 my-3" />

          <SectionLabel>
            {photographerData.name?.split(" ")[0] ?? "Photographer"}'s specializations
          </SectionLabel>

          {loadingSkills ? (
            <div className="flex gap-1.5 mb-2">
              {[90, 70, 110].map((w, i) => (
                <div key={i} style={{ width: w }} className="h-7 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse" />
              ))}
            </div>
          ) : customTypes.length === 0 ? (
            <p className="text-[13px] text-slate-400 dark:text-slate-500 mb-2">No specializations yet — add one below.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5 mb-1">
              {customTypes.map((t) => (
                <Chip
                  key={t}
                  label={cap(t)}
                  active={selected?.value === t && selected?.kind === "custom"}
                  kind="custom"
                  onClick={() => pick(t, "custom")}
                />
              ))}
            </div>
          )}

          {/* Legend + selection summary */}
          <div className="flex gap-4 mt-2.5">
            <LegendDot color="#7F77DD" label="Standard (eventType)" />
            <LegendDot color="#1D9E75" label="Custom (customEventType)" />
          </div>
          {selected && (
            <p className="text-[13px] text-slate-700 dark:text-slate-300 mt-2 mb-0">
              Selected: <strong>{cap(selected.value)}</strong> — sent as{" "}
              <code className="text-slate-600 dark:text-slate-400">{selected.kind === "std" ? "eventType" : "customEventType"}</code>
            </p>
          )}
        </div>

        {/* Date & location */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Event date">
            <div className="relative">
              <FieldIcon>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </FieldIcon>
              <input
                type="date"
                name="eventDate"
                value={form.eventDate}
                onChange={handleField}
                required
                min={new Date().toISOString().split("T")[0]}
                className="w-full box-border pl-[34px] pr-2.5 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
          </Field>

          <Field label="Event time">
            <div className="relative flex gap-2">
                <FieldIcon>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                </svg>
                </FieldIcon>
                <input
                type="time"
                name="eventTime"
                value={form.eventTime}
                onChange={handleField}
                required
                className="flex-1 box-border pl-[34px] pr-2.5 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
                />
            </div>
        </Field>
        </div>

        {/* Location */}
        <Field label="Location">
          <div className="relative">
            <FieldIcon>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                <circle cx="12" cy="9" r="2.5" />
              </svg>
            </FieldIcon>
            <input
              name="location"
              value={form.location}
              onChange={handleField}
              placeholder="e.g. Kathmandu"
              required
              className="w-full box-border pl-[34px] pr-2.5 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>
        </Field>

        {/* Duration & price */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Duration (hours)">
            <div className="relative">
              <FieldIcon>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </FieldIcon>
              <input
                type="number"
                name="durationHours"
                value={form.durationHours}
                onChange={handleField}
                min="1"
                max="24"
                placeholder="6"
                required
                className="w-full box-border pl-[34px] pr-2.5 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          </Field>

          <Field label="Price (NPR)">
            <div className="relative">
              <FieldIcon>
                <span className="text-sm text-slate-400 dark:text-slate-500 font-medium">₨</span>
              </FieldIcon>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleField}
                min="0"
                placeholder="15000"
                required
                className="w-full box-border pl-[34px] pr-2.5 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          </Field>
        </div>

        {submitError && <p className="text-[13px] text-red-600 dark:text-red-400 mb-2.5">{submitError}</p>}

        <div className="flex gap-2.5 mt-[18px]">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-lg text-[15px] cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 bg-sky-400 dark:bg-sky-500 text-white border-none rounded-lg text-[15px] font-semibold hover:bg-sky-500 dark:hover:bg-sky-600 transition"
            style={{
              opacity: submitting ? 0.7 : 1,
              cursor: submitting ? "not-allowed" : "pointer",
            }}
          >
            {submitting ? "Submitting…" : "Submit booking"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ── Sub-components ─────────────────────────────────────────── */

function Field({ label, children }) {
  return (
    <div className="mb-3.5">
      <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <p className="mb-2 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
      {children}
    </p>
  );
}

function FieldIcon({ children }) {
  return (
    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 flex items-center pointer-events-none z-10">
      {children}
    </span>
  );
}

function Chip({ label, active, kind, onClick }) {
  const activeClass =
    kind === "std"
      ? "bg-[#EEEDFE] dark:bg-[#3C3489]/30 border-[#7F77DD] text-[#3C3489] dark:text-[#C7C2F5]"
      : "bg-[#E1F5EE] dark:bg-[#085041]/30 border-[#1D9E75] text-[#085041] dark:text-[#5FDCB3]";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1 border rounded-full text-[13px] cursor-pointer transition-all leading-snug ${
        active
          ? activeClass
          : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300"
      }`}
    >
      {label}
    </button>
  );
}

function LegendDot({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
      <span className="text-xs text-slate-500 dark:text-slate-400">{label}</span>
    </div>
  );
}