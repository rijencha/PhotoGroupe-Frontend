import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Banknote,
  Calendar,
  Check,
  X,
  Loader2,
  PenLine,
  Trash2,
  Camera,
  ListChecks,
  Clock3,
  Inbox,
  Sparkles,
  Flag,
} from "lucide-react";
import { useToast } from "../../../hooks/useToast";
import { getCurrentUser } from "../../../services/auth";
import {
  rejectBid,
  submitBid,
  editBid,
  withdrawBid,
  getBidsForEvent,
  acceptBid,
  getPublicBidsForEvent,
} from "../../../services/bidding";
import ReportModal from "../../admin/report/ReportModel";

const FIELD =
  "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-black px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 " +
  "placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors duration-150 " +
  "focus:border-slate-900 dark:focus:border-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-slate-300 " +
  "hover:border-slate-300 dark:hover:border-slate-600";

const LABEL = "mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300";

const STATUS_STYLE = {
  PENDING:   "bg-amber-900 text-amber-200 border-amber-200",
  ACCEPTED:  "bg-emerald-900 text-emerald-200 border-emerald-200",
  REJECTED:  "bg-red-900 text-red-200 border-red-200",
  WITHDRAWN: "bg-slate-900 text-slate-200 border-slate-200",
};

const fmtMoney = (n) => (typeof n === "number" ? `Rs. ${n.toLocaleString("en-IN")}` : "—");

const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

const emptyDraft = { price: "", proposal: "", servicesIncluded: "", deliveryDays: "" };

// ── Avatar helper ────────────────────────────────────────────────────
function PhotographerAvatar({ bid, isMine, size = 32 }) {
  const avatarUrl =
    bid.photographerAvatar ??
    bid.photographer?.profilePicture ??
    bid.photographer?.avatarUrl ??
    null;

  const name =
    bid.photographerName ??
    bid.photographer?.fullName ??
    bid.photographer?.name ??
    (isMine ? "You" : "P");

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        style={{ width: size, height: size }}
        className="rounded-md object-cover flex-shrink-0 ring-1 ring-slate-200 dark:ring-slate-700"
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.35 }}
      className="rounded-md bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 font-semibold flex items-center justify-center flex-shrink-0 ring-1 ring-sky-200 dark:ring-sky-800"
    >
      {initials}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
const Bidding = ({ eventId, ownerId }) => {
  const toast = useToast();
  const navigate = useNavigate();
  const me = getCurrentUser();

  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [formOpen, setFormOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState(null); // { reportedUserId, bidId }
  const [showReportModal, setShowReportModal] = useState(false);

  const isOwner = me && ownerId != null && String(me.id) === String(ownerId);
  const isOwnerRef = useRef(isOwner);
  const myBid = bids.find((b) => String(b.photographerId ?? b.photographer?.id) === String(me?.id));

  const lowestBidId = useMemo(() => {
    const active = bids.filter((b) => b.status === "PENDING");
    if (active.length < 2) return null;
    return active.reduce((min, b) => (b.price < min.price ? b : min), active[0]).id;
  }, [bids]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = isOwnerRef.current
        ? await getBidsForEvent(eventId)
        : await getPublicBidsForEvent(eventId);
      setBids(Array.isArray(data) ? data : data?.bids ?? []);
    } catch (err) {
      toast.error(err?.message ?? "Couldn't load bids. Try again.");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => { load(); }, [load]);

  const resetForm = () => {
    setDraft(emptyDraft);
    setEditingId(null);
    setFormOpen(false);
  };

  const startEdit = (bid) => {
    setDraft({
      price: bid.price ?? "",
      proposal: bid.proposal ?? "",
      servicesIncluded: bid.servicesIncluded ?? "",
      deliveryDays: bid.deliveryDays ?? "",
    });
    setEditingId(bid.id);
    setFormOpen(true);
  };

  const validate = () => {
    if (!draft.price || Number(draft.price) <= 0) return "Enter a bid amount.";
    if (!draft.proposal.trim()) return "Add a short proposal.";
    if (!draft.deliveryDays || Number(draft.deliveryDays) <= 0) return "Enter delivery time in days.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return toast.error(err);

    const payload = {
      price: Number(draft.price),
      proposal: draft.proposal.trim(),
      servicesIncluded: draft.servicesIncluded.trim(),
      deliveryDays: Number(draft.deliveryDays),
    };

    setSubmitting(true);
    try {
      if (editingId) {
        const updated = await editBid(editingId, payload);
        setBids((prev) => prev.map((b) => (b.id === editingId ? { ...b, ...payload, ...updated } : b)));
        toast.success("Bid updated.");
      } else {
        const created = await submitBid(eventId, payload);
        setBids((prev) => [...prev, created ?? { ...payload, id: `tmp-${Date.now()}`, status: "PENDING" }]);
        toast.success("Bid submitted.");
      }
      resetForm();
    } catch (err) {
      toast.error(err?.message ?? "Couldn't submit your bid. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (bidId) => {
    setActingId(bidId);
    try {
      await withdrawBid(bidId);
      setBids((prev) => prev.map((b) => (b.id === bidId ? { ...b, status: "WITHDRAWN" } : b)));
      toast.success("Bid withdrawn.");
    } catch (err) {
      toast.error(err?.message ?? "Couldn't withdraw the bid.");
    } finally {
      setActingId(null);
    }
  };

  const handleAccept = async (bidId) => {
    setActingId(bidId);
    try {
      await acceptBid(bidId);
      setBids((prev) =>
        prev.map((b) =>
          b.id === bidId ? { ...b, status: "ACCEPTED" } : b.status === "PENDING" ? { ...b, status: "REJECTED" } : b
        )
      );
      toast.success("Bid accepted. Booking confirmed.");
    } catch (err) {
      toast.error(err?.message ?? "Couldn't accept this bid.");
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (bidId) => {
    setActingId(bidId);
    try {
      await rejectBid(bidId);
      setBids((prev) => prev.map((b) => (b.id === bidId ? { ...b, status: "REJECTED" } : b)));
      toast.success("Bid rejected.");
    } catch (err) {
      toast.error(err?.message ?? "Couldn't reject this bid.");
    } finally {
      setActingId(null);
    }
  };

  const canBid = me && !isOwner && (!myBid || myBid.status === "WITHDRAWN" || myBid.status === "REJECTED");
  const visibleBids = bids.filter((b) => isOwner || b.status !== "WITHDRAWN");
  const activeCount = bids.filter((b) => b.status !== "WITHDRAWN").length;

  return (
    <div className="flex flex-col gap-5">
      {/* Panel header */}
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
          <Camera size={15} className="text-slate-400 dark:text-slate-500" />
          {isOwner ? "Bids received" : "Bidding"}
        </h3>
        {!loading && (
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {activeCount} {activeCount === 1 ? "bid" : "bids"}
          </span>
        )}
      </div>

      {/* My bid status / bid CTA, for non-owners */}
      {!isOwner && (
        <>
          {myBid && myBid.status === "PENDING" && !formOpen && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-900/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                  <Clock3 size={13} /> Your bid is pending
                </span>
                <span className="font-semibold text-slate-200 text-sm">{fmtMoney(myBid.price)}</span>
              </div>
              <p className="mt-2 text-xs text-slate-200 leading-relaxed">{myBid.proposal}</p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => startEdit(myBid)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <PenLine size={12} /> Edit
                </button>
                <button
                  onClick={() => handleWithdraw(myBid.id)}
                  disabled={actingId === myBid.id}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors disabled:opacity-60"
                >
                  {actingId === myBid.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                  Withdraw
                </button>
              </div>
            </div>
          )}

          {myBid && myBid.status === "ACCEPTED" && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400">
              <Check size={15} /> Your bid was accepted — booking confirmed.
            </div>
          )}

          {myBid && myBid.status === "REJECTED" && !formOpen && (
            <div className="flex items-center gap-2 rounded-xl border border-red-100 dark:border-red-900 bg-red-50/60 dark:bg-red-950/30 px-4 py-3 text-sm text-red-500 dark:text-red-400">
              <X size={15} /> Your bid wasn't selected this time.
            </div>
          )}

          {!formOpen && canBid && (
            <button
              onClick={() => setFormOpen(true)}
              className="w-full rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2.5 text-sm font-medium text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white active:scale-[0.99] transition-all"
            >
              Place a bid
            </button>
          )}

          <AnimatePresence>
            {formOpen && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                onSubmit={handleSubmit}
                className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4"
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL}><Banknote size={13} /> Your price</label>
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400 dark:text-slate-500">
                          Rs.
                        </span>
                        <input
                          type="number"
                          inputMode="numeric"
                          className={`${FIELD} pl-9`}
                          placeholder="45,000"
                          value={draft.price}
                          onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={LABEL}><Calendar size={13} /> Delivery time</label>
                      <div className="relative">
                        <input
                          type="number"
                          inputMode="numeric"
                          className={`${FIELD} pr-12`}
                          placeholder="7"
                          value={draft.deliveryDays}
                          onChange={(e) => setDraft((d) => ({ ...d, deliveryDays: e.target.value }))}
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 dark:text-slate-500">
                          days
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={LABEL}><PenLine size={13} /> Proposal</label>
                    <textarea
                      className={`${FIELD} resize-none`}
                      rows={3}
                      placeholder="What you'll bring to this event…"
                      value={draft.proposal}
                      onChange={(e) => setDraft((d) => ({ ...d, proposal: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className={LABEL}>
                      <ListChecks size={13} /> What's included
                      <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
                    </label>
                    <input
                      className={FIELD}
                      placeholder="100 edited photos, drone coverage, highlight video…"
                      value={draft.servicesIncluded}
                      onChange={(e) => setDraft((d) => ({ ...d, servicesIncluded: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-3.5 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-medium text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors disabled:opacity-60"
                  >
                    {submitting && <Loader2 size={14} className="animate-spin" />}
                    {editingId ? "Save changes" : "Submit bid"}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </>
      )}

      {!isOwner && visibleBids.length > 0 && <div className="h-px bg-slate-100 dark:bg-slate-800" />}

      {/* Bid list */}
      <div>
        {loading ? (
          <div className="flex items-center justify-center py-10 text-slate-400 dark:text-slate-500">
            <Loader2 size={18} className="animate-spin" />
          </div>
        ) : visibleBids.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 py-10 text-center">
            <Inbox size={20} className="text-slate-300 dark:text-slate-600" />
            <p className="text-sm text-slate-400 dark:text-slate-500">No bids yet.</p>
            {isOwner && <p className="text-xs text-slate-300 dark:text-slate-600">Photographers will appear here once they bid.</p>}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visibleBids.map((bid, i) => {
              const style = STATUS_STYLE[bid.status] ?? STATUS_STYLE.PENDING;
              const isMine = String(bid.photographerId ?? bid.photographer?.id) === String(me?.id);
              const isLowest = bid.id === lowestBidId && bid.status === "PENDING";
              const photographerId = bid.photographerId ?? bid.photographer?.id;
              const name =
                bid.photographerName ??
                bid.photographer?.fullName ??
                bid.photographer?.name ??
                (isMine ? "You" : "Photographer");

              return (
                <motion.div
                  key={bid.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`relative flex flex-col rounded-xl border p-4 transition-colors ${
                    isLowest
                      ? "border-sky-200 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/20"
                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  }`}
                >
                  {isLowest && (
                    <span className="absolute -top-2.5 right-4 flex items-center gap-1 rounded-full bg-sky-500 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white shadow-sm">
                      <Sparkles size={9} /> Best offer
                    </span>
                  )}

                  {/* ── Photographer row with avatar + navigate ── */}
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => photographerId && navigate(`/Lists/${photographerId}`)}
                      className="flex items-center gap-2.5 min-w-0 group text-left"
                      title={`View ${name}'s profile`}
                    >
                      <PhotographerAvatar bid={bid} isMine={isMine} size={50} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                          {name}
                          {isMine && !isOwner && (
                            <span className="ml-1.5 text-xs font-normal text-slate-400 dark:text-slate-500">(you)</span>
                          )}
                        </p>
                        {bid.createdAt && (
                          <p className="text-[11px] text-slate-400 dark:text-slate-500">{fmtDate(bid.createdAt)}</p>
                        )}
                      </div>
                    </button>

                    <span className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${style}`}>
                      {bid.status}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">{fmtMoney(bid.price)}</p>

                  {bid.proposal && (
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">{bid.proposal}</p>
                  )}

                  {bid.servicesIncluded && (
                    <p className="mt-2 flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <ListChecks size={12} className="mt-0.5 flex-shrink-0 text-slate-400 dark:text-slate-500" />
                      <span className="line-clamp-2">{bid.servicesIncluded}</span>
                    </p>
                  )}

                  {bid.deliveryDays && (
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <Calendar size={12} className="text-slate-400 dark:text-slate-500" />
                      Delivers in {bid.deliveryDays} day{bid.deliveryDays !== 1 ? "s" : ""}
                    </p>
                  )}

                  {isOwner && bid.status === "PENDING" && (
                    <div className="mt-auto flex gap-2 pt-3">
                      <button
                        onClick={() => handleAccept(bid.id)}
                        disabled={actingId === bid.id}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 px-3 py-1.5 text-xs font-medium text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors disabled:opacity-60"
                      >
                        {actingId === bid.id ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                        Accept
                      </button>
                      <button
                        onClick={() => handleReject(bid.id)}
                        disabled={actingId === bid.id}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-60"
                      >
                        <X size={12} />
                        Reject
                      </button>
                      <button
                        onClick={() => {
                          setReportTarget({ reportedUserId: bid.photographerId, bidId: bid.id });
                          setShowReportModal(true);
                        }}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                        aria-label="Report bidder"
                      >
                        <Flag size={14} />
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
      {showReportModal && reportTarget && (
          <ReportModal
            reportedUserId={reportTarget.reportedUserId}
            contextType="BID"
            contextId={reportTarget.bidId}
            onClose={() => { setShowReportModal(false); setReportTarget(null); }}
          />
        )}
    </div>
  );
};

export default Bidding;