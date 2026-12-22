import { FeaturedProject, Project } from "../lib/Project";

const featuredProjects = [
  new FeaturedProject({
    id: "aconite-restaurant",
    name: "Aconite Restaurant",
    category: "Food & Dining / Full-Stack Web App",
    description: "A group project: a restaurant website where customers order food for delivery, track their order, and book tables, with an admin dashboard for running the restaurant.",
    // What the app lets people do.
    features: [
      "Order food for delivery and track its status",
      "Book a table, with a daily reservation limit set by the admin",
      "Manage orders, reservations, menu availability, and messages from an admin dashboard",
      "See sales stats like revenue and top-selling dishes",
    ],
    // Fill these in to finish the case study; each one stays hidden while it's null.
    // role: what you personally built, e.g. "Built the ordering flow and the Express API in a team of four."
    // outcome: what came of it, e.g. "Presented to our class as the final project for Web Development."
    role: null,
    outcome: null,
    technologies: ["Node.js", "Express", "MongoDB", "JavaScript", "Bootstrap"],
    image: "/aconite-restaurant.png",
    altImage: "/aconite-dish.jpg", // second picture in the ring
    githubUrl: "YOUR_GITHUB_URL",
    liveUrl: null,
    year: 2026,
  }),
  new FeaturedProject({
    id: "akyatph",
    name: "AkyatPH",
    category: "Travel / Mobile and Web App",
    description: "An app for finding and booking guided climbs in the Philippines, with a web dashboard where tour operators run their trips, permits, and guides.",
    // What the app lets people do.
    features: [
      "Browse trails with maps and elevation profiles, then pick a date and book",
      "Follow each booking, from payment to permit status",
      "Identify plants on the trail from a photo",
      "Share summit logs, join hiking groups, and earn summit badges",
      "Run trips, permits, guides, and staff from the operator dashboard",
    ],
    // Fill these in to finish the case study; each one stays hidden while it's null.
    role: null,
    outcome: null,
    technologies: ["TypeScript", "React Native", "Expo", "Next.js", "Supabase", "PostgreSQL"],
    image: "/akyatph.jpg",
    altImage: "/akyatph-dashboard.jpg",
    githubUrl: "https://github.com/Eliaz-commit/AKYAT-PH",
    liveUrl: null,
    year: 2026,
  }),
];

const otherProjects = [
  new Project({
    id: "c-link",
    name: "C-Link",
    category: "Transportation / Web System",
    description: "A transportation-focused web system designed to help commuters view transportation information and monitor their booked vehicle.",
    longDescription: "C-Link is a comprehensive transportation web system built to streamline the commuting experience. The platform allows users to view real-time transportation information, book vehicles, and track their booked rides. Built with a modern tech stack featuring React for the frontend and PHP/Laravel for the backend, with MySQL as the database.",
    features: [
      "See real-time transportation information",
      "Book a vehicle",
      "Track a booked ride",
    ],
    technologies: ["React", "PHP", "Laravel", "MySQL", "Tailwind CSS"],
    image: null,
    githubUrl: "YOUR_GITHUB_URL",
    liveUrl: "YOUR_LIVE_URL",
    year: 2026,
  }),
];

// In the order they appear on the site.
export const projects = [...featuredProjects, ...otherProjects];
