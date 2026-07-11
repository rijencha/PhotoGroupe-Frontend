import workshop1 from "../../../assets/heropic.jpg";
import workshop2 from "../../../assets/mt.jpg";
import workshop3 from "../../../assets/hero2.jpg";

export const WORKSHOPS = [
  {
    id: 1,
    title: "Golden Hour Portrait Masterclass",
    date: "2026-07-15",
    location: "Thamel, Kathmandu",
    price: 2500,
    duration: "4 hours",
    seatsAvailable: 8,
    image: workshop1,
    photographer: { name: "Rijen Maharjan", avatar: null },
    description:
      "Learn how to harness the magic of golden hour light for stunning portrait photography. Covers camera settings, posing, and post-processing techniques for warm, cinematic results.",
  },
  {
    id: 2,
    title: "Landscape & Mountain Photography",
    date: "2026-07-22",
    location: "Nagarkot, Bhaktapur",
    price: 3500,
    duration: "6 hours",
    seatsAvailable: 5,
    image: workshop2,
    photographer: { name: "Sita Thapa", avatar: null },
    description:
      "A full-day outdoor workshop covering composition, exposure, and how to capture dramatic mountain landscapes. Includes sunrise shoot and editing walkthrough.",
  },
  {
    id: 3,
    title: "Wedding Photography Bootcamp",
    date: "2026-08-03",
    location: "Patan, Lalitpur",
    price: 5000,
    duration: "8 hours",
    seatsAvailable: 3,
    image: workshop3,
    photographer: { name: "Arjun Shrestha", avatar: null },
    description:
      "An intensive bootcamp covering every phase of wedding photography — from preparations and ceremony to reception. Real venue, real lighting challenges, real feedback.",
  },
  {
    id: 4,
    title: "Street Photography Walk",
    date: "2026-08-10",
    location: "Asan, Kathmandu",
    price: 1500,
    duration: "3 hours",
    seatsAvailable: 12,
    image: workshop1,
    photographer: { name: "Maya Gurung", avatar: null },
    description:
      "Hit the streets of old Kathmandu with a seasoned documentary photographer. Learn to find candid moments, work with available light, and tell stories through your lens.",
  },
];