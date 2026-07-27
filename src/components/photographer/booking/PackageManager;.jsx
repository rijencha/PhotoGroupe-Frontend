import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineX,
  HiOutlineCheck,
  HiOutlineClock,
  HiOutlineCurrencyDollar,
  HiOutlineTag,
  HiOutlineArrowLeft,
} from "react-icons/hi";
import { createPackageTemplate, deletePackageTemplate, getMyPackageTemplates, updatePackageTemplate } from "../../../services/packageService";

// ─── Constants ────────────────────────────────────────────────
const PACKAGE_TYPES = ["CUSTOM", "PREMIUM"];

const defaultForm = {
  name: "",
  price: "",
  packageType: "CUSTOM",
  description: "",
  deliveryDays: "",
};

// ─── Package Type Badge ───────────────────────────────────────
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

// ─── Package Form Modal ───────────────────────────────────────
const PackageFormModal = ({ initial, onSave, onClose, loading }) => {
  const [form, setForm] = useState(initial ?? defaultForm);
  const [error, setError] = useState(null);

  const isEdit = !!initial?.id;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return setError("Package name is required.");
    if (!form.price || Number(form.price) <= 0) return setError("Enter a valid price.");
    if (!form.deliveryDays || Number(form.deliveryDays) < 1) return setError("Enter valid delivery days.");
    setError(null);
    await onSave(form);
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 dark:bg-black/70"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-black border border-transparent dark:border-slate-800 rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            {isEdit ? "Edit Package" : "Create Package"}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            <HiOutlineX className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Package Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Wedding Basic"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400 dark:focus:ring-sky-500 focus:border-transparent transition"
            />
          </div>

          {/* Price + Delivery */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Price (NPR)</label>
              <input
                name="price"
                type="number"
                min="0"
                value={form.price}
                onChange={handleChange}
                placeholder="25000"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400 dark:focus:ring-sky-500 focus:border-transparent transition"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Delivery Days</label>
              <input
                name="deliveryDays"
                type="number"
                min="1"
                value={form.deliveryDays}
                onChange={handleChange}
                placeholder="10"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400 dark:focus:ring-sky-500 focus:border-transparent transition"
              />
            </div>
          </div>

          {/* Package Type */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Package Type</label>
            <div className="flex gap-2">
              {PACKAGE_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, packageType: type }))}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition ${
                    form.packageType === type
                      ? "bg-sky-500 text-white border-sky-500"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-300 dark:hover:border-sky-600"
                  }`}
                >
                  {type.charAt(0) + type.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5">
              {form.packageType === "PREMIUM"
                ? "Fixed price — client can only accept or reject."
                : "Negotiable — client can counter-offer."}
            </p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="300 edited photos + album"
              rows={3}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400 dark:focus:ring-sky-500 focus:border-transparent transition resize-none"
            />
          </div>

          {error && (
            <p className="text-xs text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-900 rounded-xl px-4 py-2.5">
              {error}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white text-sm font-medium transition"
            >
              {loading ? (isEdit ? "Saving…" : "Creating…") : isEdit ? "Save Changes" : "Create Package"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Delete Confirm Modal ─────────────────────────────────────
const DeleteConfirmModal = ({ pkg, onConfirm, onClose, loading }) => (
  <div
    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 dark:bg-black/70"
    onClick={(e) => e.target === e.currentTarget && onClose()}
  >
    <div className="bg-white dark:bg-black border border-transparent dark:border-slate-800 rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4">
      <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center mx-auto mb-4">
        <HiOutlineTrash className="w-5 h-5 text-rose-500 dark:text-rose-400" />
      </div>
      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 text-center mb-1">Delete package?</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-5">
        <span className="font-medium text-slate-700 dark:text-slate-200">"{pkg.name}"</span> will be permanently removed.
        Sent packages are not affected.
      </p>
      <div className="flex gap-3">
        <button
          onClick={onClose}
          className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white text-sm font-medium transition"
        >
          {loading ? "Deleting…" : "Delete"}
        </button>
      </div>
    </div>
  </div>
);

// ─── Package Card ─────────────────────────────────────────────
const PackageCard = ({ pkg, onEdit, onDelete }) => (
  <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5 hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm transition-all flex flex-col gap-3">
    <div className="flex items-start justify-between gap-2">
      <div>
        <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-1">{pkg.name}</p>
        <TypeBadge type={pkg.packageType} />
      </div>
      <div className="flex gap-1.5 flex-shrink-0">
        <button
          onClick={() => onEdit(pkg)}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
        >
          <HiOutlinePencil className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
        </button>
        <button
          onClick={() => onDelete(pkg)}
          className="p-1.5 rounded-lg border border-rose-100 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
        >
          <HiOutlineTrash className="w-3.5 h-3.5 text-rose-400 dark:text-rose-400" />
        </button>
      </div>
    </div>

    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">{pkg.description}</p>

    <div className="flex items-center gap-4 pt-1 border-t border-slate-50 dark:border-slate-800">
      <span className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 font-medium">
        <HiOutlineCurrencyDollar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
        NPR {Number(pkg.price).toLocaleString()}
      </span>
      <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
        <HiOutlineClock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
        {pkg.deliveryDays} days delivery
      </span>
    </div>
  </div>
);

// ─── Skeleton Card ────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5 space-y-3">
    <div className="h-4 w-36 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
    <div className="h-3 w-16 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-full" />
    <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
    <div className="h-3 w-2/3 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
    <div className="flex gap-4 pt-1 border-t border-slate-50 dark:border-slate-800">
      <div className="h-3 w-24 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
      <div className="h-3 w-20 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
    </div>
  </div>
);

// ─── Main Component ───────────────────────────────────────────
const PackageManager = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = create, obj = edit
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const data = await getMyPackageTemplates();
      setTemplates(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTemplates(); }, []);

  const handleSave = async (form) => {
    setActionLoading(true);
    try {
      if (editTarget?.id) {
        const updated = await updatePackageTemplate(editTarget.id, form);
        setTemplates((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      } else {
        const created = await createPackageTemplate(form);
        setTemplates((prev) => [created, ...prev]);
      }
      setShowForm(false);
      setEditTarget(null);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await deletePackageTemplate(deleteTarget.id);
      setTemplates((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const openCreate = () => { setEditTarget(null); setShowForm(true); };
  const openEdit = (pkg) => { setEditTarget(pkg); setShowForm(true); };

  return (
    <div className="space-y-5">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
      >
        <HiOutlineArrowLeft className="w-4 h-4" />
        Back
      </button>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-700 dark:text-slate-100">Packages</h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">Manage your pricing templates for clients.</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium transition"
        >
          <HiOutlinePlus className="w-4 h-4" />
          New Package
        </button>
      </div>

      {/* Summary row */}
      {!loading && templates.length > 0 && (
        <div className="flex items-center gap-4 text-xs text-slate-400 dark:text-slate-500">
          <span className="flex items-center gap-1">
            <HiOutlineTag className="w-3.5 h-3.5" />
            {templates.length} package{templates.length !== 1 ? "s" : ""}
          </span>
          <span>{templates.filter((t) => t.packageType === "PREMIUM").length} Premium</span>
          <span>{templates.filter((t) => t.packageType === "CUSTOM").length} Custom</span>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : templates.length === 0 ? (
        <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-12 text-center">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-500/10 flex items-center justify-center mx-auto mb-3">
            <HiOutlineTag className="w-5 h-5 text-sky-400 dark:text-sky-400" />
          </div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">No packages yet</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">Create your first pricing package to send to clients.</p>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium transition"
          >
            <HiOutlinePlus className="w-4 h-4" /> Create Package
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {templates.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} onEdit={openEdit} onDelete={setDeleteTarget} />
          ))}
        </div>
      )}

      {/* Modals */}
      {showForm && (
        <PackageFormModal
          initial={editTarget}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          loading={actionLoading}
        />
      )}
      {deleteTarget && (
        <DeleteConfirmModal
          pkg={deleteTarget}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
          loading={actionLoading}
        />
      )}
    </div>
  );
};

export default PackageManager;