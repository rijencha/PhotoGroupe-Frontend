import { useState, useRef, useEffect, useCallback } from "react";
import {
  X, Upload, Loader2, Calendar, Clock, MapPin,
  Wallet, Users, FileText, ImagePlus, Sparkles,
  ZoomIn, ZoomOut, Check, Crop,
} from "lucide-react";
import { createWorkshop, updateWorkshop } from "../../../services/workshopService";

const toDatetimeLocal = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// ─── Field wrapper — icon-labeled input group ───────────────────────────────
const Field = ({ icon: Icon, iconClassName = "text-slate-400 dark:text-slate-200", label, children }) => (
  <div>
    <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
      {Icon && <Icon className={`w-3.5 h-3.5 ${iconClassName}`} />}
      {label}
    </label>
    {children}
  </div>
);

const inputClass =
  "w-full text-sm text-slate-700 dark:text-slate-100 bg-slate-50/60 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-sky-400 focus:ring-4 focus:ring-sky-50 dark:focus:ring-sky-950 transition-all";
// ─── Cover crop viewport (matches the cover preview aspect ratio) ──────────
const CROP_ASPECT = 21 / 9; // wide banner, close to the h-44 cover preview
const VIEWPORT_W = 520;
const VIEWPORT_H = Math.round(VIEWPORT_W / CROP_ASPECT);
const OUTPUT_W = 1400;
const OUTPUT_H = Math.round(OUTPUT_W / CROP_ASPECT);
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

const clampOffset = (offset, dispW, dispH) => {
  const minX = Math.min(0, VIEWPORT_W - dispW);
  const minY = Math.min(0, VIEWPORT_H - dispH);
  return {
    x: Math.min(0, Math.max(minX, offset.x)),
    y: Math.min(0, Math.max(minY, offset.y)),
  };
};

// ─── Cropper modal — drag to reposition, slider to zoom ────────────────────
const ImageCropper = ({ imageSrc, onCancel, onConfirm }) => {
  const imgRef = useRef(null);
  const dragState = useRef(null);

  const [natSize, setNatSize] = useState(null); // { w, h }
  const [baseScale, setBaseScale] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const handleImageLoad = () => {
    const img = imgRef.current;
    if (!img) return;
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const scale = Math.max(VIEWPORT_W / w, VIEWPORT_H / h);
    setNatSize({ w, h });
    setBaseScale(scale);
    setZoom(1);
    setOffset({
      x: (VIEWPORT_W - w * scale) / 2,
      y: (VIEWPORT_H - h * scale) / 2,
    });
  };

  const dispW = natSize ? natSize.w * baseScale * zoom : 0;
  const dispH = natSize ? natSize.h * baseScale * zoom : 0;

  const handlePointerDown = (e) => {
    dragState.current = { startX: e.clientX, startY: e.clientY, startOffset: offset };
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (e) => {
      if (!dragState.current) return;
      const { startX, startY, startOffset } = dragState.current;
      const next = {
        x: startOffset.x + (e.clientX - startX),
        y: startOffset.y + (e.clientY - startY),
      };
      setOffset(clampOffset(next, dispW, dispH));
    };
    const handleUp = () => {
      dragState.current = null;
      setDragging(false);
    };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [dragging, dispW, dispH]);

  const handleZoomChange = (e) => {
    const newZoom = Number(e.target.value);
    if (!natSize) return;
    // keep the point under the viewport's center fixed while zooming
    const centerX = VIEWPORT_W / 2;
    const centerY = VIEWPORT_H / 2;
    const imgX = (centerX - offset.x) / (baseScale * zoom);
    const imgY = (centerY - offset.y) / (baseScale * zoom);
    const newDispW = natSize.w * baseScale * newZoom;
    const newDispH = natSize.h * baseScale * newZoom;
    const next = {
      x: centerX - imgX * baseScale * newZoom,
      y: centerY - imgY * baseScale * newZoom,
    };
    setZoom(newZoom);
    setOffset(clampOffset(next, newDispW, newDispH));
  };

  const handleConfirm = () => {
    if (!natSize) return;
    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_W;
    canvas.height = OUTPUT_H;
    const ctx = canvas.getContext("2d");
    const scaleToNatural = 1 / (baseScale * zoom);
    const sx = -offset.x * scaleToNatural;
    const sy = -offset.y * scaleToNatural;
    const sW = VIEWPORT_W * scaleToNatural;
    const sH = VIEWPORT_H * scaleToNatural;
    ctx.drawImage(imgRef.current, sx, sy, sW, sH, 0, 0, OUTPUT_W, OUTPUT_H);
    canvas.toBlob(
      (blob) => {
        if (blob) onConfirm(blob);
      },
      "image/jpeg",
      0.92
    );
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-sm px-4">
      <div className="bg-white dark:bg-neutral-800 rounded-3xl w-full max-w-xl shadow-2xl shadow-slate-900/20 ring-1 ring-slate-900/5 overflow-hidden">
        <div className="flex items-center justify-between px-6 pt-5 pb-4">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-500 uppercase tracking-widest mb-1">
              <Crop className="w-3 h-3" />
              Adjust cover
            </p>
            <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200 tracking-tight">
              Position & zoom your image
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="px-6">
          <div
            className="relative mx-auto rounded-2xl overflow-hidden bg-slate-900 select-none touch-none "
            style={{ width: VIEWPORT_W, maxWidth: "100%", height: VIEWPORT_H, cursor: dragging ? "grabbing" : "grab" }}
            onPointerDown={handlePointerDown}
          >
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              onLoad={handleImageLoad}
              draggable={false}
              className="absolute top-0 left-0 max-w-none pointer-events-none"
              style={{
                width: dispW || "auto",
                height: dispH || "auto",
                transform: `translate(${offset.x}px, ${offset.y}px)`,
              }}
            />
            {/* subtle frame */}
            <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/25 rounded-2xl" />
          </div>
        </div>

        <div className="flex items-center gap-3 px-6 pt-4">
          <ZoomOut className="w-4 h-4 text-slate-400 dark:text-slate-100 shrink-0" />
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.01}
            value={zoom}
            onChange={handleZoomChange}
            disabled={!natSize}
            className="w-full accent-slate-800 dark:accent-slate-100"
          />
          <ZoomIn className="w-4 h-4 text-slate-400 dark:text-slate-100 shrink-0" />
        </div>

        <div className="flex gap-2.5 px-6 pt-5 pb-6">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 text-sm font-medium text-slate-500 hover:text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors dark:text-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!natSize}
            className="flex-[1.4] py-2.5 text-sm font-medium text-white bg-gradient-to-b from-slate-800 to-slate-900 rounded-xl hover:from-slate-700 hover:to-slate-800 shadow-sm shadow-slate-900/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Check className="w-4 h-4" />
            Use this crop
          </button>
        </div>
      </div>
    </div>
  );
};

const WorkshopFormModal = ({ workshop, onClose, onSaved }) => {
  const isEdit = Boolean(workshop);

  const [form, setForm] = useState({
    title: workshop?.title || "",
    workshopDate: toDatetimeLocal(workshop?.workshopDate) || "",
    location: workshop?.location || "",
    duration: workshop?.duration || "",
    price: workshop?.price ?? "",
    totalSeats: workshop?.totalSeats ?? "",
    description: workshop?.description || "",
  });
  const [coverImageFile, setCoverImageFile] = useState(null);
  const [preview, setPreview] = useState(workshop?.coverImage || null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Cropper state — holds the freshly-picked image while the user adjusts it
  const [cropSrc, setCropSrc] = useState(null);
  const fileInputRef = useRef(null);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCropSrc(reader.result);
    reader.readAsDataURL(file);
    // reset so picking the same file again still fires onChange
    e.target.value = "";
  };

  const handleCropCancel = () => setCropSrc(null);

  const handleCropConfirm = useCallback((blob) => {
    const file = new File([blob], "cover.jpg", { type: "image/jpeg" });
    setCoverImageFile(file);
    setPreview(URL.createObjectURL(blob));
    setCropSrc(null);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title: form.title,
      workshopDate: new Date(form.workshopDate).toISOString(),
      location: form.location,
      duration: form.duration,
      price: Number(form.price),
      totalSeats: Number(form.totalSeats),
      description: form.description,
    };

    try {
      const saved = isEdit
        ? await updateWorkshop(workshop.id, payload, coverImageFile)
        : await createWorkshop(payload, coverImageFile);
      onSaved(saved);
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center py-8 px-4 bg-black/50 dark:bg-black/70 backdrop-sm">
      <div className="bg-white dark:bg-black rounded-3xl w-full max-w-xl max-h-[90vh] shadow-2xl shadow-slate-900/10 dark:shadow-black/30 ring-1 ring-slate-900/5 dark:ring-white/10 animate-in fade-in zoom-in-95 duration-200 flex flex-col overflow-hidden">

        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-7 pt-6 pb-5">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-500 uppercase tracking-widest mb-1">
              <Sparkles className="w-3 h-3" />
              {isEdit ? "Edit" : "New"}
            </p>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white tracking-tight">
              {isEdit ? "Edit Workshop" : "Create Workshop"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto scrollbar-hide px-7 pb-7 space-y-5">
          {/* Cover image */}
          <label className="group block cursor-pointer">
            <div className="relative h-44 rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 dark:bg-neutral-900 group-hover:border-sky-300 transition-colors">
              {preview ? (
                <>
                  <img src={preview} alt="Cover preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 text-xs font-medium text-white bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-full ring-1 ring-white/30 transition-opacity">
                      <ImagePlus className="w-3.5 h-3.5" /> Change cover
                    </span>
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-center">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-neutral-700 hover:dark:bg-neutral-800 flex items-center justify-center group-hover:bg-sky-100 transition-colors">
                    <Upload className="w-4.5 h-4.5 text-sky-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-600">Upload a cover image</p>
                    <p className="text-xs text-slate-400 mt-0.5">JPG, PNG up to 10MB · you'll be able to crop it</p>
                  </div>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImagePick}
              className="hidden"
            />
          </label>
          {preview && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="-mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-600 transition-colors"
            >
              <Crop className="w-3.5 h-3.5" />
              Re-crop cover image
            </button>
          )}

          {/* Title */}
          <Field icon={FileText} label="Title">
            <input
              required
              value={form.title}
              onChange={handleChange("title")}
              className={inputClass}
              placeholder="Golden Hour Portrait Workshop"
            />
          </Field>

          {/* Date + Duration */}
          <div className="grid grid-cols-2 gap-3">
            <Field icon={Calendar} label="Date & Time">
              <input
                required
                type="datetime-local"
                value={form.workshopDate}
                onChange={handleChange("workshopDate")}
                className={`${inputClass} [color-scheme:light]`}
              />
            </Field>
            <Field icon={Clock} label="Duration">
              <input
                required
                value={form.duration}
                onChange={handleChange("duration")}
                placeholder="3 hours"
                className={inputClass}
              />
            </Field>
          </div>

          {/* Location */}
          <Field icon={MapPin} label="Location">
            <input
              required
              value={form.location}
              onChange={handleChange("location")}
              className={inputClass}
              placeholder="Patan Durbar Square, Lalitpur"
            />
          </Field>

          {/* Price + Seats */}
          <div className="grid grid-cols-2 gap-3">
            <Field icon={Wallet} label="Price (NPR)">
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400 font-medium">₨</span>
                <input
                  required
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={handleChange("price")}
                  className={`${inputClass} pl-7`}
                  placeholder=" 0"
                />
              </div>
            </Field>
            <Field icon={Users} label="Total Seats">
              <input
                required
                type="number"
                min="1"
                value={form.totalSeats}
                onChange={handleChange("totalSeats")}
                className={inputClass}
                placeholder="0"
              />
            </Field>
          </div>

          {/* Description */}
          <Field icon={FileText} label="Description">
            <textarea
              rows={3}
              value={form.description}
              onChange={handleChange("description")}
              className={`${inputClass} resize-none leading-relaxed`}
              placeholder="What will participants learn?"
            />
          </Field>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 bg-rose-50 border border-rose-100 rounded-xl">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
              <p className="text-xs text-rose-600">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 text-sm font-medium text-slate-500 hover:text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-[1.4] py-2.5 text-sm font-medium text-white bg-gradient-to-b from-slate-800 to-slate-900 rounded-xl hover:from-slate-700 hover:to-slate-800 shadow-sm shadow-slate-900/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {isEdit ? "Save changes" : "Create workshop"}
            </button>
          </div>
         </div>
        </form>
      </div>

      {cropSrc && (
        <ImageCropper
          imageSrc={cropSrc}
          onCancel={handleCropCancel}
          onConfirm={handleCropConfirm}
        />
      )}
    </div>
  );
};

export default WorkshopFormModal;