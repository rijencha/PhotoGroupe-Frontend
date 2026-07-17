import { useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import bannerImage from "../../../assets/heropic.jpg";
import banner2 from "../../../assets/mt.jpg";
import banner3 from "../../../assets/hero2.jpg";
import { getActiveBanners } from "../../../services/adsService";

const STATIC_SLIDES = [
  {
    type: "static",
    image: bannerImage,
    overlay: "rgba(0,0,0,0.5)",
    badge: "Professional photography",
    title: "Capture every moment\nwith the right photographer",
    sub: "Browse talented photographers near you, view their work, and book a session in minutes.",
    btnLabel: "Explore photographers",
    btnPath: "/lists",
  },
  {
    type: "static",
    image: banner2,
    overlay: "rgba(15,40,80,0.6)",
    badge: "Wedding specialists",
    title: "Your perfect day\ndeserves perfect photos",
    sub: "Find experienced wedding photographers who know how to tell your story beautifully.",
    btnLabel: "Find wedding photographers",
    btnPath: "/lists",
  },
  {
    type: "static",
    image: banner3,
    overlay: "rgba(60,10,60,0.55)",
    badge: "Portrait sessions",
    title: "Look your best\nin every frame",
    sub: "Professional portrait sessions for individuals, families, and corporate teams.",
    btnLabel: "Book a portrait session",
    btnPath: "/lists",
  },
];

const STATS = [
  { value: "500+", label: "Photographers" },
  { value: "12k+", label: "Sessions booked" },
  { value: "4.9★", label: "Average rating" },
];

const Banner = () => {
  const navigate = useNavigate();
  const [slides, setSlides] = useState(STATIC_SLIDES);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getActiveBanners("HOME")
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : (data?.content ?? []);
        const adSlides = list.map((b) => ({
          type: "ad",
          id: b.id,
          image: b.imageUrl ?? b.image,
          overlay: "rgba(0,0,0,0.45)",
          badge: "Sponsored",
          title: b.title,
          sub: "",
          btnLabel: "Learn more",
          targetUrl: b.targetUrl,
        }));
        setSlides([...STATIC_SLIDES, ...adSlides]);
      })
      .catch((err) => {
        console.error("Failed to fetch home banners:", err);
      });
    return () => { cancelled = true; };
  }, []);

  const next = useCallback(() => setCurrent(i => (i + 1) % slides.length), [slides.length]);
  const prev = () => setCurrent(i => (i - 1 + slides.length) % slides.length);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const id = setInterval(next, 6000);
    return () => clearInterval(id);
  }, [paused, next, slides.length]);

  useEffect(() => {
    if (current >= slides.length) setCurrent(0);
  }, [slides.length, current]);

  const slide = slides[current];
  if (!slide) return null;

  const handleCta = () => {
    if (slide.type === "ad") {
      if (slide.targetUrl) window.open(slide.targetUrl, "_blank", "noopener,noreferrer");
    } else {
      navigate(slide.btnPath);
    }
  };

  return (
    <div
        className="relative w-full aspect-[19/7] flex flex-col items-center justify-center px-3 py-6 sm:px-6 sm:py-16 overflow-hidden rounded-xl"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
    >
        {/* Preloaded background layers — only active one is visible */}
        {slides.map((s, i) => (
        <div
            key={s.id ?? i}
            className="absolute inset-0 transition-opacity duration-700"
            style={{
            opacity: i === current ? 1 : 0,
            backgroundImage: `linear-gradient(${s.overlay}, ${s.overlay}), url(${s.image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            }}
        />
        ))}

        {/* Prev arrow */}
        {slides.length > 1 && (
        <button
          onClick={prev}
          className="absolute left-1.5 sm:left-4 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/15 hover:bg-white/30 text-white transition border border-white/20"
        >
          <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
        </button>
        )}

        {/* Next arrow */}
        {slides.length > 1 && (
        <button
          onClick={next}
          className="absolute right-1.5 sm:right-4 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/15 hover:bg-white/30 text-white transition border border-white/20"
        >
          <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
        </button>
        )}

        {/* Slide content */}
        <div key={current} className="relative z-10 flex flex-col items-center animate-fade-in max-w-full">
        {slide.badge && (
          <span className="mb-1.5 sm:mb-4 text-[8px] sm:text-[11px] font-medium tracking-widest uppercase text-sky-200 bg-white/10 border border-white/25 rounded-full px-2.5 sm:px-4 py-0.5 sm:py-1">
              {slide.badge}
          </span>
        )}
        <h1 className="text-base sm:text-3xl md:text-4xl font-semibold text-white text-center leading-snug mb-1 sm:mb-2 whitespace-pre-line px-1">
            {slide.title}
        </h1>
        <p className="hidden sm:block text-sm md:text-base text-white/75 text-center max-w-md mb-8 leading-relaxed min-h-[3rem]">
            {slide.sub || "\u00A0"}
        </p>
        <button
            onClick={handleCta}
            className="flex items-center gap-2 bg-white text-sky-700 font-medium text-[10px] sm:text-sm rounded-full px-3.5 py-1.5 sm:px-7 sm:py-2.5 hover:opacity-90 hover:scale-105 transition-all"
        >
            {slide.btnLabel}
        </button>
        </div>

        {/* Dot indicators */}
        {slides.length > 1 && (
        <div className="relative z-10 flex items-center gap-1.5 sm:gap-2 mt-2.5 sm:mt-8">
        {slides.map((_, i) => (
            <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`rounded-full transition-all ${
                i === current ? "w-3 sm:w-5 h-1 sm:h-1.5 bg-white" : "w-1 sm:w-1.5 h-1 sm:h-1.5 bg-white/40"
            }`}
            />
        ))}
        </div>
        )}

        {/* Stats */}
        <div className="relative z-10 hidden sm:flex items-center gap-8 mt-6">
        {STATS.map((s, i) => (
            <div key={i} className="flex items-center gap-8">
            {i > 0 && <div className="w-px h-8 bg-white/20" />}
            <div className="text-center">
                <p className="text-xl font-medium text-white">{s.value}</p>
                <p className="text-[11px] text-white/60 mt-0.5">{s.label}</p>
            </div>
            </div>
        ))}
        </div>
    </div>
    );
};

export default Banner;