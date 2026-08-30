export const CATEGORIES = [
  "Home Cleaning", "Plumbing", "Electrician", "AC Repair & Service",
  "Salon at Home", "Tutoring", "Car Wash & Detailing", "Pest Control"
];

// Seed providers — used to populate Firestore on first run (real mode)
// or the local demo store (demo mode). Feel free to edit freely.
export const SEED_PROVIDERS = [
  { id: "p1", name: "Bilal Cleaning Co.", category: "Home Cleaning", location: "DHA Phase 5, Karachi", experience: 6, price: 1500, rating: 4.8, bio: "Deep-cleaning specialists for homes and apartments. Eco-friendly products, fully insured team.", initials: "BC" },
  { id: "p2", name: "Karachi Pipe Works", category: "Plumbing", location: "Clifton, Karachi", experience: 9, price: 1200, rating: 4.6, bio: "Licensed plumbers handling leaks, installations and emergency call-outs, 24/7.", initials: "KP" },
  { id: "p3", name: "Volt & Spark Electric", category: "Electrician", location: "Gulshan-e-Iqbal, Karachi", experience: 5, price: 1000, rating: 4.7, bio: "Wiring, fault-finding and smart-home installs from a licensed electrical team.", initials: "VS" },
  { id: "p4", name: "CoolBreeze AC Services", category: "AC Repair & Service", location: "North Nazimabad, Karachi", experience: 8, price: 1800, rating: 4.9, bio: "Split & central AC servicing, gas refill and installation with 30-day workmanship warranty.", initials: "CB" },
  { id: "p5", name: "Glow Studio At Home", category: "Salon at Home", location: "PECHS, Karachi", experience: 4, price: 2200, rating: 4.5, bio: "Certified beauticians bringing salon-quality hair, skin and nail care to your doorstep.", initials: "GS" },
  { id: "p6", name: "Bright Minds Tutoring", category: "Tutoring", location: "Gulistan-e-Johar, Karachi", experience: 7, price: 900, rating: 4.8, bio: "O/A-Level and matric tutors for maths, physics and English — one-on-one or group sessions.", initials: "BM" },
  { id: "p7", name: "ShineRight Car Care", category: "Car Wash & Detailing", location: "Bahadurabad, Karachi", experience: 3, price: 800, rating: 4.4, bio: "Doorstep car wash, interior detailing and ceramic coating for every budget.", initials: "SR" },
  { id: "p8", name: "SafeHome Pest Control", category: "Pest Control", location: "Malir, Karachi", experience: 10, price: 2000, rating: 4.7, bio: "Termite, cockroach and rodent treatments using child- and pet-safe chemicals.", initials: "SH" }
];
