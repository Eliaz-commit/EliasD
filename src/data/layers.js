// The scroll scene in the hero takes one real project (TALA) apart, top layer first.
export const appLayers = [
  {
    id: "interface",
    tag: "Interface",
    title: "The part people touch.",
    text: "Color-coded categories and due dates, so what’s urgent is clear at a glance.",
    tools: "HTML, CSS, JavaScript",
  },
  {
    id: "logic",
    tag: "Logic",
    title: "The rules behind it.",
    text: "Sign-ins, reset codes that expire, and working out which tasks are due soon.",
    tools: "Node.js, Express",
  },
  {
    id: "data",
    tag: "Data",
    title: "The records underneath.",
    text: "Every user, category, and task, stored so it’s still there tomorrow.",
    tools: "MongoDB, Mongoose",
  },
];

// Drawn on the middle sheet: what the user does, and what the app does about it.
export const logicRules = [
  ["Log in", "check password"],
  ["Forgot password", "send expiring code"],
  ["Add a task", "save to category"],
  ["Due tomorrow", "highlight it"],
];

// Drawn on the bottom sheet; the same sample tasks that appear in the TALA screenshot.
export const dataRows = [
  ["Finish IM final project", "Study", "Oct 6"],
  ["Review for Data Structures", "Study", "Oct 7"],
  ["Submit weekly report", "Work", "Oct 8"],
  ["Buy groceries", "Personal", "Oct 8"],
];
