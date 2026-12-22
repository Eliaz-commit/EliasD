// Tools that circle the planet in the hero, one ring per group, and are listed in About.
// `icon` picks the logo in src/lib/skillIcons.js.
export const skillRings = [
  {
    id: "front",
    title: "What you see.",
    text: "The closest ring is the interface: the pages, the layout, and everything you can press.",
    skills: [
      { name: "HTML", icon: "html" },
      { name: "CSS", icon: "css" },
      { name: "JavaScript", icon: "js" },
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextjs" },
      { name: "Tailwind CSS", icon: "tailwind" },
    ],
  },
  {
    id: "back",
    title: "What makes it work.",
    text: "One ring out is the server side: accounts, rules, and the database that remembers it all.",
    skills: [
      { name: "PHP", icon: "php" },
      { name: "Laravel", icon: "laravel" },
      { name: "Node.js", icon: "nodejs" },
      { name: "REST APIs", icon: "api" },
      { name: "MySQL", icon: "mysql" },
    ],
  },
  {
    id: "tools",
    title: "What I build with.",
    text: "The outer ring holds the tools I use to design, write, and ship the rest.",
    skills: [
      { name: "Git/GitHub", icon: "git" },
      { name: "npm", icon: "npm" },
      { name: "Vercel", icon: "vercel" },
      { name: "VS Code", icon: "vscode" },
      { name: "Figma", icon: "figma" },
    ],
  },
];

export const skills = skillRings.flatMap((ring) => ring.skills);
