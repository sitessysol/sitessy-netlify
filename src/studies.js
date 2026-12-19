import { work } from "./editor.js";

const details = {
  thebeesbakehouselaunch: {
    slug: "the-bees-bake-house",
    title: "The Bees Bake House Bakery Launch Website",
    description:
      "How Sitessy built a launch website for The Bees Bake House with separate menu, gallery and story pages while keeping the bakery’s original identity.",
    lead: "What should a bakery show before it starts taking orders?",
    service: "web-development",
    serviceName: "Website development",
    color: "#f3e1d5",
    sections: [
      [
        "A useful coming-soon page",
        "The first release needed to introduce the bakery while ordering details were still being finalized. We kept the launch message on the homepage and gave visitors a menu, a gallery and a way to get in touch.",
      ],
      [
        "One place for each question",
        "Someone deciding what to try can go straight to the menu. Someone looking for the style of a cake can start in the gallery. Separate URLs also let the bakery share a specific page in a message or Instagram bio.",
      ],
      [
        "What shipped",
        "We kept the original bakery logo and built the site with React, Vite and Tailwind CSS. The first release includes the homepage, menu, story, gallery, contact page and a custom missing-page screen. Checkout and order processing were outside this release.",
      ],
    ],
  },
  "chaapa-house": {
    slug: "chaapa-house",
    title: "Chaapa House Aquarium Catalog and WhatsApp Inquiries",
    description:
      "See how Sitessy organized fish, tanks and aquarium food into a filterable catalog for Chaapa House with item-specific WhatsApp inquiries.",
    lead: "How can a shopper ask about exactly the fish or tank they’re looking at?",
    service: "product-design",
    serviceName: "UI and UX design",
    color: "#c1ebe8",
    sections: [
      [
        "Three ways into the catalog",
        "Someone choosing a first aquarium has different questions from someone restocking fish food. We separated the collection into fish, aquariums and food so a visitor can skip straight to the right shelf.",
      ],
      [
        "Keep the product in the conversation",
        "Visitors can filter the fish collection by freshwater, exotic or premium. On a product card, the inquiry link opens WhatsApp with the subject already in the draft. A shopper browsing koi food, for example, can ask about availability without retyping the product name.",
      ],
      [
        "From browsing to a store visit",
        "The contact section brings together opening hours, store details, phone and WhatsApp. A separate inquiry form gives visitors a place for questions that cover more than one product.",
      ],
    ],
  },
  "open-kitchen": {
    slug: "open-kitchen",
    title: "Open Kitchen Restaurant Website in Coonoor",
    description:
      "Explore Sitessy’s website for Open Kitchen, a Coonoor pizzeria and deli, with a browsable food menu, restaurant story and embedded location map.",
    lead: "What does a visitor need to know before heading out for a meal in Coonoor?",
    service: "web-development",
    serviceName: "Website development",
    color: "#ffdec4",
    sections: [
      [
        "Start with the food",
        "The restaurant serves more than sourdough pizza. We introduced the range early, from breakfast and deli sandwiches to homemade ice cream, so a group deciding where to eat can see the options at a glance.",
      ],
      [
        "A menu visitors can read on a phone",
        "Dish names and descriptions are part of the page. Visitors can move from a Margherita to a smoked chicken sub or filter coffee without opening a separate document. The restaurant story and customer reviews sit alongside the menu.",
      ],
      [
        "Help visitors find the door",
        "A visitor unfamiliar with Coonoor needs a location as well as a menu. We placed the visit information next to an embedded Google map, giving people a way to check the location before leaving for the restaurant.",
      ],
    ],
  },
};

export const studies = work.map(([name, repo, industry, summary]) => ({
  name,
  repo,
  industry,
  summary,
  ...details[repo],
}));
