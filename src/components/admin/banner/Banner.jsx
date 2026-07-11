// import { useNavigate } from "react-router-dom";
// import bannerImage from "../../../assets/heropic.jpg";

// const Banner = () => {
//   const navigate = useNavigate();

//   return (
//     <div className="relative w-full min-h-[320px] flex flex-col items-center justify-center px-6 py-16 overflow-hidden rounded-xl"
//       style={{
//         backgroundImage: `
//             linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)),
//             url(${bannerImage})
//         `,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//         }}
//     >
//       {/* Decorative circles */}
//       <div className="absolute w-80 h-80 rounded-full bg-white opacity-[0.02] -top-28 -right-16 pointer-events-none" />
//       <div className="absolute w-48 h-48 rounded-full bg-white opacity-[0.02] -bottom-20 -left-14 pointer-events-none" />
//       <div className="absolute w-24 h-24 rounded-full bg-white opacity-[0.02] bottom-10 right-14 pointer-events-none" />

//       {/* Badge */}
//       <span className="mb-4 text-[11px] font-medium tracking-widest uppercase text-sky-200 bg-white/10 border border-white/25 rounded-full px-4 py-1">
//         Professional photography
//       </span>

//       {/* Heading */}
//       <h1 className="text-3xl md:text-4xl font-semibold text-white text-center leading-snug mb-2">
//         Capture every moment<br />with the right photographer
//       </h1>

//       <p className="text-sm md:text-base text-white/75 text-center max-w-md mb-8 leading-relaxed">
//         Browse talented photographers near you, view their work, and book a session in minutes.
//       </p>

//       {/* CTA */}
//       <button
//         onClick={() => navigate("/lists")}
//         className="flex items-center gap-2 bg-white text-sky-700 font-medium text-sm rounded-full px-7 py-2.5 hover:opacity-90 hover:scale-105 transition-all"
//       >
//         Explore photographers
//       </button>

//       {/* Stats */}
//       <div className="flex items-center gap-8 mt-8">
//         <div className="text-center">
//           <p className="text-xl font-medium text-white">500+</p>
//           <p className="text-[11px] text-white/60 mt-0.5">Photographers</p>
//         </div>
//         <div className="w-px h-8 bg-white/20" />
//         <div className="text-center">
//           <p className="text-xl font-medium text-white">12k+</p>
//           <p className="text-[11px] text-white/60 mt-0.5">Sessions booked</p>
//         </div>
//         <div className="w-px h-8 bg-white/20" />
//         <div className="text-center">
//           <p className="text-xl font-medium text-white">4.9★</p>
//           <p className="text-[11px] text-white/60 mt-0.5">Average rating</p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Banner;


import { useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import bannerImage from "../../../assets/heropic.jpg";
import banner2 from "../../../assets/mt.jpg";
import banner3 from "../../../assets/hero2.jpg";

const SLIDES = [
  {
    image: bannerImage,
    overlay: "rgba(0,0,0,0.5)",
    badge: "Professional photography",
    title: "Capture every moment\nwith the right photographer",
    sub: "Browse talented photographers near you, view their work, and book a session in minutes.",
    btnLabel: "Explore photographers",
    btnPath: "/lists",
  },
  {
    image: banner2,
    overlay: "rgba(15,40,80,0.6)",
    badge: "Wedding specialists",
    title: "Your perfect day\ndeserves perfect photos",
    sub: "Find experienced wedding photographers who know how to tell your story beautifully.",
    btnLabel: "Find wedding photographers",
    btnPath: "/lists",
  },
  {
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
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setCurrent(i => (i + 1) % SLIDES.length), []);
  const prev = () => setCurrent(i => (i - 1 + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(next, 9000);
    return () => clearInterval(id);
  }, [paused, next]);

  const slide = SLIDES[current];

  return (
    <div
        className="relative w-full min-h-[340px] flex flex-col items-center justify-center px-6 py-16 overflow-hidden rounded-xl"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
    >
        {/* Preloaded background layers — only active one is visible */}
        {SLIDES.map((s, i) => (
        <div
            key={i}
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
        <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-8 h-8 rounded-full bg-white/15 hover:bg-white/30 text-white transition border border-white/20"
        >
        <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Next arrow */}
        <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-8 h-8 rounded-full bg-white/15 hover:bg-white/30 text-white transition border border-white/20"
        >
        <ChevronRight className="w-4 h-4" />
        </button>

        {/* Slide content */}
        <div key={current} className="relative z-10 flex flex-col items-center animate-fade-in">
        <span className="mb-4 text-[11px] font-medium tracking-widest uppercase text-sky-200 bg-white/10 border border-white/25 rounded-full px-4 py-1">
            {slide.badge}
        </span>
        <h1 className="text-3xl md:text-4xl font-semibold text-white text-center leading-snug mb-2 whitespace-pre-line">
            {slide.title}
        </h1>
        <p className="text-sm md:text-base text-white/75 text-center max-w-md mb-8 leading-relaxed">
            {slide.sub}
        </p>
        <button
            onClick={() => navigate(slide.btnPath)}
            className="flex items-center gap-2 bg-white text-sky-700 font-medium text-sm rounded-full px-7 py-2.5 hover:opacity-90 hover:scale-105 transition-all"
        >
            {slide.btnLabel}
        </button>
        </div>

        {/* Dot indicators */}
        <div className="relative z-10 flex items-center gap-2 mt-8">
        {SLIDES.map((_, i) => (
            <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`rounded-full transition-all ${
                i === current ? "w-5 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/40"
            }`}
            />
        ))}
        </div>

        {/* Stats */}
        <div className="relative z-10 flex items-center gap-8 mt-6">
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