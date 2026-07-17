import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getActiveBanners } from "../../../services/adsService";

const AdBanner = ({ slot, className = "" }) => {
  const [banners, setBanners] = useState([]);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getActiveBanners(slot)
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : (data?.content ?? []);
        setBanners(list);
        setCurrent(0);
      })
      .catch((err) => {
        console.error(`Failed to fetch banners for slot ${slot}:`, err);
      });
    return () => { cancelled = true; };
  }, [slot]);

  const next = useCallback(
    () => setCurrent((i) => (i + 1) % banners.length),
    [banners.length]
  );
  const prev = () =>
    setCurrent((i) => (i - 1 + banners.length) % banners.length);

  useEffect(() => {
    if (paused || banners.length < 2) return;
    const id = setInterval(next, 7000);
    return () => clearInterval(id);
  }, [paused, next, banners.length]);

  if (banners.length === 0) return null;

  const banner = banners[current];

  const handleVisit = () => {
    if (!banner.targetUrl) return;
    window.open(banner.targetUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      onClick={handleVisit}
      className={`group relative w-full aspect-[19/7] flex items-end px-3 sm:px-8 md:px-14 pt-6 sm:pt-14 md:pt-16 pb-2.5 sm:pb-6 md:pb-8 overflow-hidden rounded-xl bg-black/50 dark:bg-slate-900 ${
        banner.targetUrl ? "cursor-pointer" : ""
      } ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Preloaded background layers — only active one is visible */}
      {banners.map((b, i) => (
        <div
          key={b.id ?? i}
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            opacity: i === current ? 1 : 0,
            backgroundImage: `url(${b.imageUrl ?? b.image})`,
            backgroundSize: "cover",
            backgroundPosition: "top center",
            backgroundRepeat: "no-repeat",
          }}
        />
      ))}

      {/* Darkening overlay — always on over the cover image, deepens slightly on hover */}
      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors duration-300 pointer-events-none" />

      {/* Prev / Next arrows — only when there's more than one banner */}
      {banners.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-1.5 sm:left-4 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/15 hover:bg-white/30 text-white transition border border-white/20"
          >
            <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-1.5 sm:right-4 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/15 hover:bg-white/30 text-white transition border border-white/20"
          >
            <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
        </>
      )}

      {/* Sponsored tag — hover only */}
      <span className="absolute top-1.5 left-3 sm:top-4 sm:left-8 md:left-14 z-10 text-[8px] sm:text-[10px] font-medium tracking-widest uppercase text-white/90 bg-white/10 border border-white/25 rounded-full px-2 sm:px-3 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        Sponsored
      </span>

      {/* Title — bottom-left, hover only */}
      <div
        key={current}
        className="relative z-10 max-w-[75%] sm:max-w-sm md:max-w-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
      >
        <h2 className="text-sm sm:text-2xl md:text-4xl font-semibold text-white leading-snug drop-shadow-md line-clamp-2">
          {banner.title}
        </h2>
      </div>

      {/* Dot indicators — bottom-right, level with the title */}
      {banners.length > 1 && (
        <div className="absolute bottom-2.5 right-3 sm:bottom-8 sm:right-8 md:right-14 z-10 flex items-center gap-1 sm:gap-2">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
              className={`rounded-full transition-all ${
                i === current ? "w-3 sm:w-5 h-1 sm:h-1.5 bg-white" : "w-1 sm:w-1.5 h-1 sm:h-1.5 bg-white/40"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdBanner;