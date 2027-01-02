/** The words, pictures and links on the Creative page. Change content here; the sections only lay it out. */
import { Camera, Clapperboard, Globe, Home, ListChecks, Plane, ShoppingBag, User } from "lucide-react";

const T = "/creative/tfc";

/** My freelancing site, a repository of its own. */
export const FREELANCE = "https://iinoufshahii.github.io/made-by-nouf/";

/** The three stops: my story there, and the designs it gave me. */
export const stops = [
  {
    id: "saudi", code: "KSA", name: "Saudi Arabia", local: "السعودية", lang: "ar", sky: "/creative/stops/saudi-sky.webp", land: "/creative/stops/saudi-land.webp",
    alt: "Paper collage of a mud-brick house with triangle windows, palms, dunes and a coffee pot",
    story: "Where the creativity and the photography began. Live around walls this good-looking and you start framing everything.",
    gave: ["Najdi windows", "Sadu weaving", "Arabic calligraphy"],
  },
  {
    id: "malaysia", code: "MYS", name: "Malaysia", local: "Selamat datang", lang: "ms", land: "/creative/stops/malaysia-land.webp",
    alt: "Paper collage of a city skyline, a train, rainforest, hibiscus, a hornbill and a mug of milk tea",
    story: "Where tech and AI pulled up a chair and ordered a teh tarik. Things started brewing, then spilled right over the cup.",
    gave: ["Batik prints", "Rainforest green", "Extra froth"],
  },
  {
    id: "india", code: "IND", name: "India", local: "भारत", lang: "hi", sky: "/creative/stops/india-sky.webp", land: "/creative/stops/india-land.webp",
    alt: "Paper collage of seafront buildings, a local train, a black and yellow taxi and a glass of chai",
    story: "Where I am now, with the volume all the way up. More colour, more chaos, more chai, and somehow it all matches.",
    gave: ["Marigold strings", "Taxi yellow", "Happy noise"],
  },
];

/** The work, by type. */
export const kinds = [
  { id: "web", label: "UI designs and websites" },
  { id: "reels", label: "Reels and AI editing" },
  { id: "products", label: "Digital products" },
  { id: "web-apps", label: "Sharable web apps" },
];

export const chapters = [
  { id: "home", label: "Home", icon: Home },
  { id: "trip", label: "Trip", icon: Plane },
  { id: "what-i-do", label: "What I do", icon: ListChecks },
  { id: "web", label: "Web", icon: Globe },
  { id: "reels", label: "Reels & AI", icon: Clapperboard },
  { id: "products", label: "Products", icon: ShoppingBag },
  { id: "about-desk", label: "About", icon: User },
  { id: "photos", label: "Photos", icon: Camera },
];

export const screens = [
  { id: "sites", label: "Websites", slugs: ["ktmb", "athletes-edge"] },
  { id: "apps", label: "Phone apps", slugs: ["finnexus", "adaptive-planner"] },
];

/** Every reel once: file, name, what it is. */
export const reels = [
  [`${T}/reel-hero-stars`, "The Hero Code: stars", "Comic trailer"],
  [`${T}/reel-tasbih`, "The 99 + 1 game", "Game reel"],
  [`${T}/reel-hourglass`, "2 hours of scrolling", "Made with AI"],
  [`${T}/reel-intro`, "What fitrah means", "Brand intro"],
  ["/creative/work/tfc-reel", "5 things before Ramadan", "Explainer"],
  [`${T}/reel-plant`, "Ramadan is 60 days away", "Made with AI"],
  [`${T}/reel-five`, "5 things to do in Rajab", "Made with AI"],
  [`${T}/reel-hero-garden`, "The Hero Code: garden", "Comic trailer"],
];
/** Each product, with a few pictures of it. The first one is the cover in the gallery. */
const pic = (file, label) => ({ src: `${T}/${file}.webp`, label, w: 1000, h: 750 });
export const products = [
  { name: "The Hero Code", label: "The Hero Code, in the works", shots: [pic("hero-cover", "Two kids reading on the sofa"), pic("hero-pages", "Three pages from the comic")] },
  {
    name: "The Prophets Year 2027", label: "The Prophets Year 2027",
    shots: [pic("prophets-01-cover", "Cover"), pic("prophets-02-months", "All twelve months"), pic("prophets-03-inside", "Inside a month"), pic("prophets-04-goodnotes-tablet", "On a tablet")],
  },
  { name: "The Sunnah Year 2027", label: "The Sunnah Year 2027", shots: [pic("sunnah-01-cover", "Cover"), pic("sunnah-03-inside", "Inside a month"), pic("sunnah-04-year", "Year at a glance")] },
  { name: "From Knowing to Doing", label: "From Knowing to Doing", shots: [pic("planner", "Cover"), pic("planner-pages", "Three pages from the planner")] },
];

export const currently = [
  ["Learning", "Motion design, creative coding & interaction details"],
  ["Exploring", "Where generative AI fits into the design process"],
  ["Making", "Websites, and growing my Instagram page"],
];

export const stats = [
  ["3", "Countries"],
  ["20+", "Clients"],
  ["50+", "Designs"],
];

export const greetings = ["Hi", "Salam", "Hai"];

/** Side hobby. Each photo is two files in creative/photos: name.webp (full) and name-s.webp (card). */
export const photos = [
  ["moonrise", "Full moon rising over snowy mountains at dusk"],
  ["dome", "Stained glass windows around the inside of a mosque dome"],
  ["blue-boat", "Blue boat resting on clear turquoise water"],
  ["clock-tower", "Brick clock tower lit up at night"],
  ["towers", "Apartment towers, half in golden light and half in shade"],
  ["boat-sunset", "Sunset over a lake, framed by the curtains of a wooden boat"],
  ["kite", "Black kite perched on a street light, mountains behind"],
  ["mihrab", "Carved prayer niche with a pool of warm light"],
  ["island-boats", "Yellow and teal boat in front of a forested island"],
  ["pines", "Tall pine in front of a misty snow-topped mountain"],
  ["coffee", "Two cappuccinos on a gold tray in the sun"],
  ["red-sky", "Trees in silhouette against a deep red sky"],
  ["river", "River running past mountains at first light"],
  ["from-the-window", "Mountains and clouds seen from a plane window"],
  ["mural", "Painted wall at night reading Crime Scene Do Not Cross"],
  ["ducks", "A line of ducks crossing a still lake"],
  ["pagoda", "Pagoda glowing red at night"],
  ["beach-table", "Black handbag on a beach table, boats in the bay"],
  ["snow-line", "Soft clouds resting on a snowy ridge"],
  ["river-deck", "Chair on a wooden deck beside a mountain river"],
].map(([file, alt]) => ({ id: file, alt, src: `/creative/photos/${file}-s.webp`, full: `/creative/photos/${file}.webp` }));

/** What I do off the clock, as paper cutouts scattered around the text: file, what it shows, its place. */
export const hobbies = [
  ["camera", "Paper cutout of a camera"],
  ["cafe", "Paper cutout of a small cafe with a striped awning"],
  ["cod-mobile", "Paper cutout of Call of Duty: Mobile being played on a phone"],
  ["gta-v", "Paper cutout of a sports car and palm trees at sunset, for GTA V"],
];

/** Both are 15 letters long, so the board never changes width. */
export const offer = ["WANT A WEBSITE?", "OR A PORTFOLIO?"];
