import { services, articles } from "./content.js";
export const work = [
  [
    "The Bees Bake House",
    "thebeesbakehouselaunch",
    "Bakery",
    "A launch site with a coming-soon homepage, menu, gallery, bakery story and contact pages. Built with React, Vite and Tailwind CSS.",
  ],
  [
    "Chaapa House",
    "chaapa-house",
    "Aquariums",
    "An ornamental fish catalog with separate sections for fish, aquariums and food. Visitors can contact the shop directly through WhatsApp.",
  ],
  [
    "Open Kitchen",
    "open-kitchen",
    "Restaurant",
    "A Coonoor pizzeria and deli website highlighting wood-fired sourdough pizza, sandwiches and breakfast in a scrolling menu.",
  ],
];
export const defaults = {
  Introduction:
    "We build websites, online stores and AI workflows for businesses ready to grow.",
  Studio:
    "We follow the customer journey beyond the screen. When someone fills out a form, we also design how that request reaches your team and what happens next.",
  ...Object.fromEntries(work.map(([name, , , text]) => [name, text])),
  ...Object.fromEntries(services.map(([name, , , text]) => [name, text])),
  ...Object.fromEntries(
    articles.flatMap((a) => [2, 4, 6].map((i) => [a[i], a[i + 1]])),
  ),
};
