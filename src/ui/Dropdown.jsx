import { useState, useRef, useEffect, useId, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";

const Dropdown = ({
  value,
  onChange,
  options = [],
  grouped = false,
  placeholder = "Select…",
  loading = false,
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [coords, setCoords] = useState(null); // { top, left, width, openUp }
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const buttonRef = useRef(null);
  const id = useId();

  // Flatten options (with group headers as non-selectable markers) for keyboard nav
  const flat = grouped
    ? options.flatMap((g) => g.options.map((o) => ({ ...o, group: g.groupLabel })))
    : options;

  const selected = flat.find((o) => o.value === value);

  const computeCoords = () => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const panelMaxHeight = 240; // matches max-h-60
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < panelMaxHeight && rect.top > spaceBelow;

    setCoords({
      top: openUp ? rect.top : rect.bottom,
      left: rect.left,
      width: rect.width,
      openUp,
    });
  };

  // Recompute position whenever opened, and keep it in sync on scroll/resize
  // (capture phase so we catch scroll on any ancestor, including the modal body).
  useLayoutEffect(() => {
    if (!open) return;
    computeCoords();
    const handle = () => computeCoords();
    window.addEventListener("scroll", handle, true);
    window.addEventListener("resize", handle);
    return () => {
      window.removeEventListener("scroll", handle, true);
      window.removeEventListener("resize", handle);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(e.target) &&
        listRef.current &&
        !listRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      const idx = flat.findIndex((o) => o.value === value);
      setActiveIndex(idx >= 0 ? idx : 0);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (open && activeIndex >= 0 && listRef.current) {
      const el = listRef.current.querySelector(`[data-index="${activeIndex}"]`);
      el?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, open]);

  const commit = (val) => {
    onChange(val);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (!open) {
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(flat.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (flat[activeIndex]) commit(flat[activeIndex].value);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  let runningIndex = -1;

  const panel = open && coords && (
    <ul
      ref={listRef}
      id={`${id}-list`}
      role="listbox"
      aria-activedescendant={
        flat[activeIndex] ? `${id}-opt-${activeIndex}` : undefined
      }
      style={{
        position: "fixed",
        top: coords.openUp ? undefined : coords.top + 6,
        bottom: coords.openUp
          ? window.innerHeight - coords.top + 6
          : undefined,
        left: coords.left,
        width: coords.width,
        zIndex: 10000,
      }}
      className="max-h-60 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700
        bg-white dark:bg-black py-1 shadow-lg dark:shadow-black/40 animate-in fade-in duration-100"
    >
      {grouped
        ? options.map((g, gi) => (
            <li key={g.groupLabel ?? gi}>
              {g.groupLabel && (
                <div className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {g.groupLabel}
                </div>
              )}
              <ul>
                {g.options.map((o) => {
                  runningIndex += 1;
                  const idx = runningIndex;
                  const isSelected = o.value === value;
                  const isActive = idx === activeIndex;
                  return (
                    <li
                      key={o.value}
                      id={`${id}-opt-${idx}`}
                      data-index={idx}
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => commit(o.value)}
                      className={`flex items-center justify-between gap-2 px-3.5 py-2 text-sm cursor-pointer
                        ${isActive ? "bg-slate-100 dark:bg-slate-900" : ""}
                        ${isSelected ? "text-slate-900 dark:text-white font-medium" : "text-slate-700 dark:text-slate-300"}
                      `}
                    >
                      {o.label}
                      {isSelected && <Check size={14} className="text-slate-900 dark:text-white" />}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))
        : options.map((o, idx) => {
            const isSelected = o.value === value;
            const isActive = idx === activeIndex;
            return (
              <li
                key={o.value}
                id={`${id}-opt-${idx}`}
                data-index={idx}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => commit(o.value)}
                className={`flex items-center justify-between gap-2 px-3.5 py-2 text-sm cursor-pointer
                  ${isActive ? "bg-slate-100 dark:bg-slate-900" : ""}
                  ${isSelected ? "text-slate-900 dark:text-white font-medium" : "text-slate-700 dark:text-slate-300"}
                `}
              >
                {o.label}
                {isSelected && <Check size={14} className="text-slate-900 dark:text-white" />}
              </li>
            );
          })}

      {flat.length === 0 && !loading && (
        <li className="px-3.5 py-2 text-sm text-slate-400 dark:text-slate-500">No options</li>
      )}
    </ul>
  );

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={handleKeyDown}
        className={`w-full flex items-center justify-between gap-2 rounded-lg border bg-white dark:bg-black px-3.5 py-2.5 text-sm
          transition-colors duration-150 text-left
          focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-slate-300
          ${disabled ? "cursor-not-allowed opacity-60 border-slate-200 dark:border-slate-800" : "cursor-pointer hover:border-slate-300 dark:hover:border-slate-600"}
          ${open ? "border-slate-900 dark:border-slate-300 ring-1 ring-slate-900 dark:ring-slate-300" : "border-slate-200 dark:border-slate-700"}
        `}
      >
        <span className={selected ? "text-slate-900 dark:text-white" : "text-slate-400 dark:text-slate-500"}>
          {loading ? "Loading…" : selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={15}
          className={`flex-shrink-0 text-slate-400 dark:text-slate-500 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {panel && createPortal(panel, document.body)}
    </div>
  );
};

export default Dropdown;