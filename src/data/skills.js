// Tools shown in the tech-stack band under the hero and, by group, in the About section.
// `icon` picks the logo in Marquee.jsx. The band splits this list in half: the first half is
// the top row, the rest the bottom row.
export const skills = [
  { name: "HTML", icon: "html", group: "Frontend" },
  { name: "CSS", icon: "css", group: "Frontend" },
  { name: "JavaScript", icon: "js", group: "Frontend" },
  { name: "React", icon: "react", group: "Frontend" },
  { name: "Next.js", icon: "nextjs", group: "Frontend" },
  { name: "Tailwind CSS", icon: "tailwind", group: "Frontend" },
  { name: "Bootstrap", icon: "bootstrap", group: "Frontend" },
  { name: "PHP", icon: "php", group: "Backend" },
  { name: "Laravel", icon: "laravel", group: "Backend" },
  { name: "Node.js", icon: "nodejs", group: "Backend" },
  { name: "Express", icon: "express", group: "Backend" },
  { name: "REST APIs", icon: "api", group: "Backend" },
  { name: "MySQL", icon: "mysql", group: "Backend" },
  { name: "MongoDB", icon: "mongodb", group: "Backend" },
  { name: "Git/GitHub", icon: "git", group: "Tools" },
  { name: "npm", icon: "npm", group: "Tools" },
  { name: "Vercel", icon: "vercel", group: "Tools" },
  { name: "VS Code", icon: "vscode", group: "Tools" },
  { name: "Figma", icon: "figma", group: "Tools" },
];

// [{ name: "Frontend", skills: ["HTML", ...] }, ...]
export const skillGroups = [...new Set(skills.map(({ group }) => group))].map((name) => ({
  name,
  skills: skills.filter(({ group }) => group === name).map((skill) => skill.name),
}));
