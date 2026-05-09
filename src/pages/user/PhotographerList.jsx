import { motion } from "framer-motion";
import { Star, MapPin, Calendar, Eye } from "lucide-react";

import { useNavigate } from "react-router-dom";
import { Button } from "../../ui/Button";
import BookingForm from "../../components/user/booking/BookingForm";
import { useState } from "react";


const photographers = [
  {
    id: 1,
    name: "Alex Rivers",
    specialty: "Landscape & Nature",
    location: "Colorado, USA",
    rating: 4.9,
    reviews: 128,
    price: "$150/hr",
    avatar: "AR",
  },
  {
    id: 2,
    name: "Sarah Chen",
    specialty: "Portrait & Fashion",
    location: "New York, USA",
    rating: 4.8,
    reviews: 256,
    price: "$200/hr",
    avatar: "SC",
  },
  {
    id: 3,
    name: "Kenji Tanaka",
    specialty: "Street & Urban",
    location: "Tokyo, Japan",
    rating: 4.9,
    reviews: 189,
    price: "$180/hr",
    avatar: "KT",
  },
  {
    id: 4,
    name: "Diana Wells",
    specialty: "Wildlife & Nature",
    location: "London, UK",
    rating: 4.7,
    reviews: 97,
    price: "$175/hr",
    avatar: "DW",
  },
  {
    id: 5,
    name: "Marco Rossi",
    specialty: "Wedding & Events",
    location: "Rome, Italy",
    rating: 4.9,
    reviews: 312,
    price: "$220/hr",
    avatar: "MR",
  },
  {
    id: 6,
    name: "Priya Nair",
    specialty: "Editorial & Commercial",
    location: "Mumbai, India",
    rating: 4.8,
    reviews: 174,
    price: "$160/hr",
    avatar: "PN",
  },
  {
    id: 7,
    name: "Lucas Moreau",
    specialty: "Fine Art & Abstract",
    location: "Paris, France",
    rating: 4.7,
    reviews: 143,
    price: "$190/hr",
    avatar: "LM",
  },
  {
    id: 8,
    name: "Amara Osei",
    specialty: "Documentary & Journalism",
    location: "Accra, Ghana",
    rating: 4.8,
    reviews: 211,
    price: "$140/hr",
    avatar: "AO",
  },
  {
    id: 9,
    name: "Elena Volkova",
    specialty: "Architecture & Interior",
    location: "Moscow, Russia",
    rating: 4.6,
    reviews: 88,
    price: "$170/hr",
    avatar: "EV",
  },
  {
    id: 10,
    name: "Jin-ho Park",
    specialty: "Sports & Action",
    location: "Seoul, South Korea",
    rating: 4.9,
    reviews: 265,
    price: "$195/hr",
    avatar: "JP",
  },
  {
    id: 11,
    name: "Sofia Andrade",
    specialty: "Newborn & Family",
    location: "São Paulo, Brazil",
    rating: 4.8,
    reviews: 302,
    price: "$155/hr",
    avatar: "SA",
  },
  {
    id: 12,
    name: "Omar Khalil",
    specialty: "Travel & Culture",
    location: "Cairo, Egypt",
    rating: 4.7,
    reviews: 119,
    price: "$145/hr",
    avatar: "OK",
  },
];

const PhotographerList = () => {
  const navigate = useNavigate();
  const [bookingTarget, setBookingTarget] = useState(null);
  
  return (
    <section id="photographers" className="bg-slate-50 py-10">
      <div className="container mx-auto px-4 md:px-6">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 text-center"
        >
          <h2 className="mb-3 text-4xl font-extrabold text-slate-800 md:text-5xl">
            ALL <span className="text-sky-500">Photographers</span>
          </h2>
          <p className="text-lg text-slate-500">
            Book talented photographers for your next project or event
          </p>
        </motion.div>

        {/* Cards Grid */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {photographers.map((photographer, index) => (
            <motion.div
              key={photographer.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-sky-300 hover:shadow-md"
            >
              {/* Avatar + Name */}
              <div className="mb-4 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sky-500 text-lg font-bold text-white">
                  {photographer.avatar}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    {photographer.name}
                  </h3>
                  <p className="text-sm font-medium text-sky-500">
                    {photographer.specialty}
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/Lists/${photographer.id}`)}
                  className="p-0 bg-transparent border-none"
                  title="View Profile"
                >
                  <Eye className="h-5 w-5 text-slate-600 transition hover:text-sky-600" />
                </button>
              </div>

              {/* Info */}
              <div className="mb-5 space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                  {photographer.location}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Star className="h-4 w-4 shrink-0 fill-sky-400 text-sky-400" />
                  <span className="font-semibold text-slate-700">{photographer.rating}</span>
                  <span>({photographer.reviews} reviews)</span>
                </div>
              </div>

              {/* Price & Book */}
              <div className="flex items-center justify-between">
                <span className="text-xl font-extrabold text-slate-800">
                  {photographer.price}
                </span>
                <Button size="sm" onClick={() => setBookingTarget(photographer)}>
                  <Calendar />
                  Book Now
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      {bookingTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={e => e.target === e.currentTarget && setBookingTarget(null)}
        >
          <div className="relative flex w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl"
            style={{ maxHeight: "92vh" }}
          >
            {/* Drag handle */}
            <div className="mx-auto mt-3 h-1 w-10 flex-shrink-0 rounded-full bg-slate-200" />

            {/* Header */}
            <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-slate-400">
                  New Booking
                </p>
                <h2 className="text-lg font-semibold text-slate-800">
                  Book a Session
                </h2>
              </div>

              <button
                onClick={() => setBookingTarget(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="1" y1="1" x2="13" y2="13" />
                  <line x1="13" y1="1" x2="1" y2="13" />
                </svg>
              </button>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto overscroll-contain scrollbar-hide">
              <BookingForm photographer={bookingTarget} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default PhotographerList;