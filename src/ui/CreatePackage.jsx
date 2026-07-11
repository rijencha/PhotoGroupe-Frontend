import { useState } from "react";
import { createPackageTemplate } from "../services/packageService";


const PACKAGE_TYPES = ["CUSTOM", "PREMIUM"];

const defaultForm = {
  name: "",
  price: "",
  packageType: "CUSTOM",
  description: "",
  deliveryDays: "",
};

export default function CreatePackage({ onSuccess, onCancel }) {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const created = await createPackageTemplate({
        name: form.name,
        price: form.price,
        packageType: form.packageType,
        description: form.description,
        deliveryDays: form.deliveryDays,
      });
      setForm(defaultForm);
      onSuccess?.(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 w-full max-w-lg">
      <h2 className="text-lg font-semibold text-slate-800 mb-1">Create Package</h2>
      <p className="text-sm text-slate-400 mb-6">Add a new pricing package for your clients.</p>

      <div className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Package Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Wedding Basic"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
          />
        </div>

        {/* Price + Delivery row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Price (NPR)</label>
            <input
              name="price"
              type="number"
              min="0"
              value={form.price}
              onChange={handleChange}
              placeholder="25000"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Delivery Days</label>
            <input
              name="deliveryDays"
              type="number"
              min="1"
              value={form.deliveryDays}
              onChange={handleChange}
              placeholder="10"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
            />
          </div>
        </div>

        {/* Package Type */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Package Type</label>
          <div className="flex gap-2">
            {PACKAGE_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, packageType: type }))}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition ${
                  form.packageType === type
                    ? "bg-sky-500 text-white border-sky-500"
                    : "bg-white text-slate-600 border-slate-200 hover:border-sky-300"
                }`}
              >
                {type.charAt(0) + type.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="300 edited photos + album"
            rows={3}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition resize-none"
          />
        </div>

        {/* Error */}
        {error && (
          <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-500 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white text-sm font-medium transition"
          >
            {loading ? "Creating…" : "Create Package"}
          </button>
        </div>
      </div>
    </div>
  );
}