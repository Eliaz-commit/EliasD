import { FeaturedProject } from "../lib/Project";

export const featuredProjects = [
  new FeaturedProject({
    id: "akyat-ph",
    name: "AKYAT PH",
    category: "Outdoors / Mobile and Web App",
    description: "A hiking platform for the Philippines: hikers find and book guided climbs, while tour operators run their trips, permits, and hiker lists from one dashboard.",
    // What the app lets people do.
    features: [
      "Find trails and book guided climbs from a phone or the web",
      "Run trips, permits, medical checks, and check-ins from an operator dashboard",
      "Identify plants on the trail from a photo",
      "Save trails for offline use, and share hikes with a community",
    ],
    // Fill these in to finish the case study; each one stays hidden while it's null.
    role: null,
    outcome: null,
    technologies: ["React Native", "Expo", "Next.js", "TypeScript", "Supabase", "PostgreSQL"],
    image: "/akyat-ph.jpg",
    githubUrl: "https://github.com/Eliaz-commit/AKYAT-PH",
    liveUrl: null,
    year: 2026,
  }),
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
    githubUrl: "YOUR_GITHUB_URL",
    liveUrl: null,
    year: 2026,
  }),
  new FeaturedProject({
    id: "tala",
    name: "TALA",
    category: "Productivity / Full-Stack Web App",
    description: "A group project: a to-do list app where each user sorts tasks into color-coded categories, sets due dates, and sees what's urgent at a glance.",
    // What the app lets people do.
    features: [
      "Sign up, log in, and reset a forgotten password with an expiring code",
      "Organize tasks into default or custom categories with their own icon and color",
      "Set due dates; tasks due today or tomorrow are highlighted",
      "Search tasks or view every task in one list",
    ],
    // Fill these in to finish the case study; each one stays hidden while it's null.
    role: null,
    outcome: null,
    technologies: ["Node.js", "Express", "MongoDB", "Mongoose", "JavaScript"],
    image: "/tala.png",
    githubUrl: "YOUR_GITHUB_URL",
    liveUrl: null,
    year: 2026,
  }),
];

// Projects without case-study notes: `new Project({ ... })` with the same fields.
export const otherProjects = [];

// Smaller past work, listed under a "Show more" button:
// { name, year, technologies: [...], url }
export const projectArchive = [];
