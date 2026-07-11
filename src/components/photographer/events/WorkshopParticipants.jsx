import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, Search, Mail, CheckCircle2, Clock3, XCircle,
  Copy, Check, Users, CalendarCheck, SlidersHorizontal,
  CalendarDays, Wallet, AtSign, MapPin, Clock, Tag,
} from "lucide-react";
import { getWorkshopById, getWorkshopParticipants } from "../../../services/workshopService";
import StatusFilterSelect from "../../../ui/StatusFilterSelect";

// ─── Status config ──────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  CONFIRMED: {
    label: "Confirmed",
    icon: CheckCircle2,
    pill: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30",
    ring: "ring-emerald-300 dark:ring-emerald-500/40",
    dot: "bg-emerald-500",
    bar: "bg-emerald-400 dark:bg-emerald-500",
    headerBg: "bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-500/10 dark:to-black",
  },
  PENDING_PAYMENT: {
    label: "Pending payment",
    icon: Clock3,
    pill: "bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30",
    ring: "ring-amber-300 dark:ring-amber-500/40",
    dot: "bg-amber-500",
    bar: "bg-amber-400 dark:bg-amber-500",
    headerBg: "bg-gradient-to-br from-amber-50 to-white dark:from-amber-500/10 dark:to-black",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: XCircle,
    pill: "bg-rose-50 text-rose-600 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/30",
    ring: "ring-rose-200 dark:ring-rose-500/30",
    dot: "bg-rose-400",
    bar: "bg-rose-300 dark:bg-rose-500",
    headerBg: "bg-gradient-to-br from-rose-50 to-white dark:from-rose-500/10 dark:to-black",
  },
};

// ─── Avatar gradient fallback (deterministic by name) ──────────────────────
const GRADIENTS = [
  "linear-gradient(135deg,#667eea,#764ba2)",
  "linear-gradient(135deg,#4facfe,#00f2fe)",
  "linear-gradient(135deg,#fa709a,#fee140)",
  "linear-gradient(135deg,#43e97b,#38f9d7)",
  "linear-gradient(135deg,#f093fb,#f5576c)",
  "linear-gradient(135deg,#30cfd0,#667eea)",
];
const gradientFor = (str = "") => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
};

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : null;

const formatTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : null;

// ─── Copy field (email / username) ─────────────────────────────────────────
const CopyField = ({ icon: Icon, value, mono = false }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = (e) => {
    e.stopPropagation();
    if (!value) return;
    navigator.clipboard?.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors group/copy w-full text-left"
      title={`Copy ${value}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
      <span className={`truncate ${mono ? "font-mono" : ""}`}>{value}</span>
      {copied ? (
        <Check className="w-3 h-3 text-emerald-500 dark:text-emerald-400 shrink-0 ml-auto" />
      ) : (
        <Copy className="w-3 h-3 shrink-0 ml-auto opacity-0 group-hover/copy:opacity-100 transition-opacity" />
      )}
    </button>
  );
};

// ─── Participant Card (full detail) ────────────────────────────────────────
const ParticipantCard = ({ participant }) => {
  const { fullName, username, email, profilePicture, status, registeredAt, paidAt } = participant;
  const initials = (fullName || "?").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING_PAYMENT;
  const StatusIcon = config.icon;

  return (
    <div className="group relative bg-white dark:bg-black rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-lg dark:hover:shadow-slate-900/50 hover:-translate-y-0.5 transition-all duration-200">
      {/* Top color bar */}
      <div className={`h-1 w-full ${config.bar}`} />

      {/* Header */}
      <div className={`px-5 pt-5 pb-4 ${config.headerBg}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className={`relative w-14 h-14 rounded-full ring-2 ${config.ring} ring-offset-2 ring-offset-white dark:ring-offset-black shrink-0 overflow-hidden`}>
              {profilePicture ? (
                <img src={profilePicture} alt={fullName} className="w-full h-full object-cover" />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-white text-base font-semibold"
                  style={{ background: gradientFor(fullName) }}
                >
                  {initials}
                </div>
              )}
              <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full ${config.dot} ring-2 ring-white dark:ring-black`} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate" title={fullName}>{fullName}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">#{participant.participantId}</p>
            </div>
          </div>

          <span className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap ${config.pill}`}>
            <StatusIcon className="w-3 h-3" /> {config.label}
          </span>
        </div>
      </div>

      {/* Body — contact details */}
      <div className="px-5 py-4 space-y-2.5 border-t border-slate-100 dark:border-slate-800">
        <CopyField icon={AtSign} value={username ? `@${username}` : "—"} />
        <CopyField icon={Mail} value={email || "—"} />
      </div>

      {/* Footer — timeline */}
      <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
            <CalendarDays className="w-3.5 h-3.5" /> Registered
          </span>
          <span className="font-medium text-slate-600 dark:text-slate-300">
            {formatDate(registeredAt)} · {formatTime(registeredAt)}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
            <Wallet className="w-3.5 h-3.5" /> Paid
          </span>
          <span className={`font-medium ${paidAt ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-slate-500"}`}>
            {paidAt ? `${formatDate(paidAt)} · ${formatTime(paidAt)}` : "Not yet"}
          </span>
        </div>
      </div>
    </div>
  );
};

// ─── Skeleton ───────────────────────────────────────────────────────────────
const CardSkeleton = () => (
  <div className="bg-white dark:bg-black rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
    <div className="h-1 w-full bg-slate-100 dark:bg-slate-800" />
    <div className="px-5 pt-5 pb-4 flex items-center gap-3">
      <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 animate-pulse shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 w-28 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
        <div className="h-3 w-16 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
      </div>
    </div>
    <div className="px-5 py-4 space-y-2.5 border-t border-slate-100 dark:border-slate-800">
      <div className="h-3 w-32 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
      <div className="h-3 w-40 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
    </div>
    <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
      <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
      <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
    </div>
  </div>
);

// ─── Mini stat pill ─────────────────────────────────────────────────────────
const MiniStat = ({ icon: Icon, label, value, tone }) => (
  <div className="flex items-center gap-4 bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-6">
    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
      <Icon className="w-4 h-4" />
    </div>
    <div>
      <p className="text-base font-semibold text-slate-800 dark:text-slate-100 leading-none">{value}</p>
      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{label}</p>
    </div>
  </div>
);

// ─── Workshop Cover Hero (details overlaid inside the cover image) ─────────
const WorkshopCoverHero = ({ workshop }) => {
  const {
    title, coverImage, workshopDate, location, duration,
    price, seatsAvailable, totalSeats, category,
  } = workshop;

  const formattedDate = workshopDate
    ? new Date(workshopDate).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
    : null;

  const registered = Math.max((totalSeats ?? 0) - (seatsAvailable ?? 0), 0);
  const fillPct = totalSeats ? Math.round((registered / totalSeats) * 100) : 0;
  const isAlmostFull = seatsAvailable != null && seatsAvailable <= 3;

  return (
    <div className="relative w-full h-64 md:h-80 rounded-2xl overflow-hidden mb-6 border border-slate-100 dark:border-slate-800">
      {coverImage ? (
        <img src={title} alt={title} className="w-full h-full object-cover" />
      ) : null}
      {coverImage && (
        <img src={coverImage} alt={title} className="absolute inset-0 w-full h-full object-cover" />
      )}
      {!coverImage && (
        <div
          className="absolute inset-0 w-full h-full"
          style={{ background: gradientFor(title) }}
        />
      )}

      {/* Scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

      {/* Top row — category + seat badge */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        {category && (
          <span className="flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-sm ring-1 ring-white/20">
            <Tag className="w-3 h-3" /> {category}
          </span>
        )}
        <span
          className={`ml-auto flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm ring-1 ${
            isAlmostFull
              ? "bg-red-500/20 text-red-100 ring-red-300/30"
              : "bg-emerald-500/20 text-emerald-100 ring-emerald-300/30"
          }`}
        >
          {isAlmostFull ? `⚠ ${seatsAvailable} seats left` : `${seatsAvailable} seats available`}
        </span>
      </div>

      {/* Bottom content — details "inside" cover */}
      <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6">
        <h1 className="text-xl md:text-2xl font-semibold text-white leading-snug mb-3 drop-shadow-sm">
          {title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4">
          {formattedDate && (
            <span className="flex items-center gap-1.5 text-xs text-white/90">
              <CalendarDays className="w-3.5 h-3.5" /> {formattedDate}
            </span>
          )}
          {location && (
            <span className="flex items-center gap-1.5 text-xs text-white/90">
              <MapPin className="w-3.5 h-3.5" /> {location}
            </span>
          )}
          {duration && (
            <span className="flex items-center gap-1.5 text-xs text-white/90">
              <Clock className="w-3.5 h-3.5" /> {duration}
            </span>
          )}
          {price != null && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
              NPR {price.toLocaleString()} <span className="font-normal text-white/70">/ person</span>
            </span>
          )}
        </div>

        {/* Seat fill bar */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${isAlmostFull ? "bg-red-400" : "bg-emerald-400"}`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
          <span className="text-[11px] text-white/80 shrink-0">
            {registered} / {totalSeats ?? "—"} registered
          </span>
        </div>
      </div>
    </div>
  );
};

const CoverHeroSkeleton = () => (
  <div className="w-full h-64 md:h-80 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse mb-6" />
);

// ─── Main Component ─────────────────────────────────────────────────────────
const WorkshopParticipants = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [workshop, setWorkshop] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortNewest, setSortNewest] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([getWorkshopById(id), getWorkshopParticipants(id)])
      .then(([workshopData, participantData]) => {
        if (cancelled) return;
        setWorkshop(workshopData);
        setParticipants(Array.isArray(participantData) ? participantData : participantData?.content ?? []);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error(err);
        setError(err.message || "Failed to load participants");
      })
      .finally(() => !cancelled && setLoading(false));

    return () => { cancelled = true; };
  }, [id]);

  const filtered = useMemo(() => {
    let list = participants.filter((p) => {
      const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        p.fullName?.toLowerCase().includes(q) ||
        p.username?.toLowerCase().includes(q) ||
        p.email?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
    list = [...list].sort((a, b) =>
      sortNewest
        ? new Date(b.registeredAt) - new Date(a.registeredAt)
        : new Date(a.registeredAt) - new Date(b.registeredAt)
    );
    return list;
  }, [participants, search, statusFilter, sortNewest]);

  const confirmedCount = participants.filter((p) => p.status === "CONFIRMED").length;
  const pendingCount = participants.filter((p) => p.status === "PENDING_PAYMENT").length;
  const cancelledCount = participants.filter((p) => p.status === "CANCELLED").length;

  const counts = {
    ALL: participants.length,
    CONFIRMED: confirmedCount,
    PENDING_PAYMENT: pendingCount,
    CANCELLED: cancelledCount,
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-sky-500 dark:hover:text-sky-400 text-sm mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to workshops
        </button>

        {loading ? (
          <div className="animate-pulse space-y-5">
            <CoverHeroSkeleton />
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-16 bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl" />
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <p className="text-sm text-red-500 dark:text-red-400 mb-3">{error}</p>
          </div>
        ) : (
          <>
            {/* Cover hero with workshop details overlaid */}
            {workshop && <WorkshopCoverHero workshop={workshop} />}

            <p className="text-sm text-slate-400 dark:text-slate-500 mb-6">
              {participants.length} total registration{participants.length !== 1 && "s"}
            </p>

            {/* Mini stats */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <MiniStat icon={Users} label="Confirmed" value={confirmedCount} tone="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" />
              <MiniStat icon={Clock3} label="Pending" value={pendingCount} tone="bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400" />
              <MiniStat icon={CalendarCheck} label="Cancelled" value={cancelledCount} tone="bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400" />
            </div>

            {/* Filters */}
            <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
              <StatusFilterSelect value={statusFilter} onChange={setStatusFilter} counts={counts} />

              <div className="relative flex-1 min-w-[250px]">
                <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search participants…"
                  className="pl-9 pr-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl w-full focus:outline-none focus:border-slate-400 dark:focus:border-sky-500 bg-white dark:bg-black text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
              <button
                onClick={() => setSortNewest((s) => !s)}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-white dark:hover:bg-slate-900 transition-colors bg-white dark:bg-black"
                title="Toggle sort order"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                {sortNewest ? "Newest" : "Oldest"}
              </button>
            </div>

            {/* Card grid */}
            {filtered.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-black border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                <Users className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400 dark:text-slate-500">No participants match your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((p) => (
                  <ParticipantCard key={p.participantId} participant={p} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default WorkshopParticipants;