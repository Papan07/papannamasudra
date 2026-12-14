export type Locale = "en" | "es";

export interface ProjectItem {
  slug: string;
  title: string;
  role: string;
  category: string;
  to: string;
  year: string;
  summary: string;
  stack: string[];
  image: { src: string; alt: string };
  video: { src: string; title: string };
}

export interface ServiceStack {
  title: string;
  longTitle: string;
  number: string;
  debut: string;
  position: string;
  experience: string;
}

export interface ExperimentItem {
  title: string;
  description: string;
  year: number;
  categories: string[];
  thumbnailUrl: string;
  videoUrl: string;
  experiment: string;
}

export interface AboutSkillItem {
  title: string;
  subtitle: string;
  stars: number;
  image: { src: string; alt: string };
  imageMaxWidth: number;
}

export interface GlobeCountry {
  id: number;
  code: string;
  group: "red" | "green" | "blue" | "pink";
  latitude: number;
  longitude: number;
  nameEn: string;
  nameEs: string;
}

export interface GrigolettiProject {
  title: string;
  year: string;
  branch: string;
  href: string;
  image: string;
}

export const GRIGOLETTI_PROJECTS: GrigolettiProject[] = [
  {
    title: "LIONS VM",
    year: "2026",
    branch: "Insurance",
    href: "https://lions-vm.de",
    image: "/assets/images/grigoletti/lions-vm.png",
  },
  {
    title: "GERMAN MUSEUMS ASSOCIATION",
    year: "2026",
    branch: "Shopping guide",
    href: "https://einkaufsfuehrer-museen.de/",
    image: "/assets/images/grigoletti/german-museums.webp",
  },
  {
    title: "ALICE TOSCHI",
    year: "2026",
    branch: "Psychologist",
    href: "https://alicetoschi.ch",
    image: "/assets/images/grigoletti/alice-toschi.png",
  },
  {
    title: "BAGGERMÜLLER",
    year: "2026",
    branch: "Construction",
    href: "https://baggermueller.ch",
    image: "/assets/images/grigoletti/baggermueller.png",
  },
  {
    title: "PETER BERATUNGEN",
    year: "2025",
    branch: "Finances",
    href: "https://peterberatungen.framer.website",
    image: "/assets/images/grigoletti/peter-beratungen.webp",
  },
];

export interface GrigolettiBenefit {
  id: string;
  icon: "maximize" | "sparkles" | "key" | "message" | "compass" | "zap" | "target";
  titleEn: string;
  titleEs: string;
  descriptionEn: string;
  descriptionEs: string;
}

export const GRIGOLETTI_BENEFITS: GrigolettiBenefit[] = [
  {
    id: "benefit1",
    icon: "maximize",
    titleEn: "Individual.",
    titleEs: "Individual.",
    descriptionEn: "Every design is created from scratch, tailored precisely to your brand.",
    descriptionEs: "Cada diseño se crea desde cero, adaptado exactamente a tu marca.",
  },
  {
    id: "benefit2",
    icon: "sparkles",
    titleEn: "Details.",
    titleEs: "Detalles.",
    descriptionEn: "Thoughtful animations, smooth transitions, precise typography.",
    descriptionEs: "Animaciones cuidadas, transiciones fluidas y tipografía precisa.",
  },
  {
    id: "benefit3",
    icon: "key",
    titleEn: "Fixed price.",
    titleEs: "Precio fijo.",
    descriptionEn: "You know from the start what the project will cost.",
    descriptionEs: "Sabes desde el principio cuánto costará el proyecto.",
  },
  {
    id: "benefit4",
    icon: "message",
    titleEn: "Feedback.",
    titleEs: "Feedback.",
    descriptionEn: "Revisions are an integral part of the process. Until everything is just right.",
    descriptionEs: "Las revisiones son parte integral del proceso. Hasta que todo quede perfecto.",
  },
  {
    id: "benefit5",
    icon: "compass",
    titleEn: "Communication.",
    titleEs: "Comunicación.",
    descriptionEn: "Simple and straightforward via Email or WhatsApp.",
    descriptionEs: "Simple y directa por correo o WhatsApp.",
  },
  {
    id: "benefit6",
    icon: "zap",
    titleEn: "Simple.",
    titleEs: "Simple.",
    descriptionEn: "You can easily update your new website yourself after launch.",
    descriptionEs: "Puedes actualizar fácilmente tu nueva web por tu cuenta tras el lanzamiento.",
  },
  {
    id: "benefit7",
    icon: "target",
    titleEn: "Support.",
    titleEs: "Soporte.",
    descriptionEn: "Still here for you even after launch.",
    descriptionEs: "Seguimos aquí para ayudarte incluso después del lanzamiento.",
  },
];

export interface GrigolettiFaqItem {
  number: string;
  questionEn: string;
  questionEs: string;
  answerEn: string;
  answerEs: string;
}

export const GRIGOLETTI_FAQS: GrigolettiFaqItem[] = [
  {
    number: "(01)",
    questionEn: "How long does a project take?",
    questionEs: "¿Cuánto tiempo toma un proyecto?",
    answerEn:
      "That depends on the scope. A one-pager is finished in 2-4 weeks, while larger websites take longer accordingly.",
    answerEs:
      "Depende del alcance. Una landing page está lista en 2 a 4 semanas, mientras que sitios web más grandes toman proporcionalmente más tiempo.",
  },
  {
    number: "(02)",
    questionEn: "Do I need to prepare anything myself?",
    questionEs: "¿Debo preparar algo por mi cuenta?",
    answerEn:
      "Ideally, you provide images. If not, no problem. I’ll help you structure everything effectively and optimize it if needed.",
    answerEs:
      "Idealmente compartes las imágenes. Si no, no hay problema: te ayudo a estructurar todo de forma efectiva y optimizarlo si hace falta.",
  },
  {
    number: "(03)",
    questionEn: "What is Framer?",
    questionEs: "¿Qué es Framer?",
    answerEn:
      "Framer is a modern website builder that allows design and development to be implemented visually and efficiently. Content can later be easily edited by yourself.\n\nUnlike traditional systems like WordPress, Framer does not require ongoing updates or plugins.",
    answerEs:
      "Framer es un creador web moderno que permite implementar diseño y desarrollo de forma visual y eficiente. Luego puedes editar el contenido fácilmente.\n\nA diferencia de sistemas tradicionales como WordPress, Framer no requiere actualizaciones constantes ni plugins.",
  },
  {
    number: "(04)",
    questionEn: "Are there ongoing costs?",
    questionEs: "¿Existen costos recurrentes?",
    answerEn:
      "Hosting and domain are billed separately. The website itself is a one-time fixed price.",
    answerEs:
      "El hosting y el dominio se facturan por separado. El sitio web en sí tiene un precio fijo único.",
  },
  {
    number: "(05)",
    questionEn: "What if I don’t like the design?",
    questionEs: "¿Qué pasa si no me gusta el diseño?",
    answerEn:
      "No problem. I’ll revise the website until both you and I are 100% satisfied.\n\nHowever, keep in mind that the design must primarily appeal to your target audience, not just to you.",
    answerEs:
      "Sin problema. Revisaré el sitio hasta que ambos estemos 100% satisfechos.\n\nEso sí, ten en cuenta que el diseño debe atraer principalmente a tu público objetivo, no solo a ti.",
  },
  {
    number: "(06)",
    questionEn: "Is the website mobile-optimized?",
    questionEs: "¿El sitio web está optimizado para móviles?",
    answerEn:
      "Yes, of course. Every page is optimized for desktop, tablet, and smartphone.",
    answerEs:
      "Sí, por supuesto. Cada página está optimizada para escritorio, tablet y smartphone.",
  },
  {
    number: "(07)",
    questionEn: "What if I have no idea about technology at all?",
    questionEs: "¿Y si no sé nada de tecnología?",
    answerEn:
      "No problem. You’ll get an introduction to the system and can then manage the content yourself. And if you prefer, I can take care of that for you as well.",
    answerEs:
      "No hay problema. Recibirás una introducción al sistema para gestionar el contenido por tu cuenta. Y si lo prefieres, también puedo encargarme de ello por ti.",
  },
  {
    number: "(08)",
    questionEn: "Do you also do SEO?",
    questionEs: "¿También haces SEO?",
    answerEn:
      "Yes! Technical SEO and on-page optimization are an integral part of every project. I ensure your website is search engine friendly from the start. This includes, among other things, clean structure, optimized meta tags, and fast loading times.",
    answerEs:
      "¡Sí! El SEO técnico y la optimización on-page son parte integral de cada proyecto. Me aseguro de que tu sitio sea amigable con los buscadores desde el inicio, con estructura limpia, meta etiquetas optimizadas y tiempos de carga rápidos.",
  },
];

export const BALLON_VIDEOS = [
  { file: "kevin-fonseca-ballon-video.mp4", link: "/work/kevin-fonseca", experiment: "" },
  { file: "takashi-ballon-video.mp4", link: "/experiments", experiment: "Takashi Murakami" },
  { file: "david-ferro-ballon-video.mp4", link: "/work/david-ferro-portfolio", experiment: "" },
  { file: "bopz-ballon-video.mp4", link: "/work/bopz", experiment: "" },
  { file: "forge-ballon-video.mp4", link: "/work/forge", experiment: "" },
  { file: "wonderland-ballon-video.mp4", link: "/work/wonderland", experiment: "" },
  { file: "heliosww-ballon-video.mp4", link: "/work/helios-worldwide", experiment: "" },
  { file: "supersquad-ballon-video.mp4", link: "/work/super-squad", experiment: "" },
  { file: "cj-agency-ballon-video.mp4", link: "/work/cj-agency", experiment: "" },
  { file: "music-visualizer-ballon-video.mp4", link: "/experiments", experiment: "Music Visualizer" },
  { file: "candela-ballon-video.mp4", link: "/work/candela", experiment: "" },
  { file: "pacman-visualizer-ballon-video.mp4", link: "/experiments", experiment: "Pacman Audiovisualizer" },
  { file: "mercury-ballon-video.mp4", link: "/work/mercury", experiment: "" },
  { file: "qatar-ballon-video.mp4", link: "/experiments", experiment: "Qatar 2022" },
  { file: "zenly-ballon-video.mp4", link: "/work/zenly-ecommerce", experiment: "" },
  { file: "sneakers-ballon-video.mp4", link: "/experiments", experiment: "Sneaker Editor" },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: "kevin-fonseca",
    title: "Kevin Fonseca",
    role: "Solo Developer — Freelance",
    category: "Webflow",
    to: "/work/kevin-fonseca",
    year: "2024",
    summary:
      "Portfolio website crafted in Webflow with custom GSAP interactions, kinetic typography, and fluid page transitions.",
    stack: ["Webflow", "GSAP", "Lenis", "JavaScript"],
    image: {
      src: "/assets/images/works/kevin-fonseca/kevin-fonseca-home-thumbnail.webp",
      alt: "Screenshot of Kevin Fonseca Website",
    },
    video: {
      src: "/assets/images/works/kevin-fonseca/kevin-fonseca-website-recording.mp4",
      title: "Kevin Fonseca website recording",
    },
  },
  {
    slug: "mercury",
    title: "Mercury",
    role: "Co-Developer & Co-Designer — Helios Worldwide",
    category: "Web Development",
    to: "/work/mercury",
    year: "2024",
    summary:
      "High-contrast editorial digital experience featuring micro-interactions, custom scroll choreography, and responsive grid systems.",
    stack: ["Next.js", "TypeScript", "GSAP", "Tailwind CSS"],
    image: {
      src: "/assets/images/works/mercury/mercury-website-home-thumbnail.webp",
      alt: "Screenshot of Mercury website",
    },
    video: {
      src: "/assets/images/works/mercury/mercury-website-recording.mp4",
      title: "Mercury website recording",
    },
  },
  {
    slug: "bopz",
    title: "BOPZ",
    role: "UI Team Developer — End Game Interactive",
    category: "Game Development",
    to: "/work/bopz",
    year: "2023",
    summary:
      "Interactive game UI, HUD systems, and stylized motion transitions engineered for fast-paced multiplayer gameplay.",
    stack: ["Unity", "C#", "UI Toolkit", "Shader Graph"],
    image: {
      src: "/assets/images/works/bopz/bopz-home-thumbnail.webp",
      alt: "Screenshot of BOPZ video game",
    },
    video: {
      src: "/assets/images/works/bopz/bopz-game-trailer.mp4",
      title: "BOPZ trailer video",
    },
  },
  {
    slug: "zenly-ecommerce",
    title: "Zenly Ecommerce",
    role: "Junior Developer — Makata Studio",
    category: "Shopify",
    to: "/work/zenly-ecommerce",
    year: "2022",
    summary:
      "Custom Shopify storefront combining a 3D interactive world with seamless product exploration and checkout.",
    stack: ["Shopify", "Three.js", "Liquid", "JavaScript"],
    image: {
      src: "/assets/images/works/zenly/zenly-ecommerce-screenshoot.webp",
      alt: "Screenshot of Zenly Ecommerce 3D world",
    },
    video: {
      src: "/assets/images/works/zenly/zenly-ecommerce-recording.mp4",
      title: "Zenly Ecommerce website Recording",
    },
  },
  {
    slug: "cj-agency",
    title: "CJ Agency",
    role: "Solo Developer — Freelance / Helios Worldwide",
    category: "Webflow",
    to: "/work/cj-agency",
    year: "2024",
    summary:
      "Agency showcase built on Webflow with structured CMS collections, custom code animations, and crisp editorial pacing.",
    stack: ["Webflow", "GSAP", "CMS", "Custom CSS"],
    image: {
      src: "/assets/images/works/cj-agency/cj-agency-home-thumbnail.webp",
      alt: "Screenshot of CJ Agency website",
    },
    video: {
      src: "/assets/images/works/cj-agency/cj-agency-website-recording.mp4",
      title: "CJ Agency website recording",
    },
  },
  {
    slug: "david-ferro-portfolio",
    title: "David Ferro Portfolio",
    role: "Solo Developer — Freelance",
    category: "Web Development",
    to: "/work/david-ferro-portfolio",
    year: "2023",
    summary:
      "Minimalist interactive portfolio focused on clean transitions, responsive media galleries, and tactile cursor feedback.",
    stack: ["Vue", "Nuxt", "GSAP", "Lenis"],
    image: {
      src: "/assets/images/works/david-ferro/david-ferro-home-thumbnail.webp",
      alt: "Screenshot of David Ferro portfolio website",
    },
    video: {
      src: "/assets/images/works/david-ferro/david-ferro-website-recording.mp4",
      title: "David Ferro Portfolio website recording",
    },
  },
  {
    slug: "candela",
    title: "Candela",
    role: "Solo Developer — Helios Worldwide",
    category: "Web Development",
    to: "/work/candela",
    year: "2024",
    summary:
      "Brand experience site engineered with dynamic storytelling sections, rich visual rhythm, and custom animation timelines.",
    stack: ["Nuxt", "GSAP", "Tailwind CSS", "TypeScript"],
    image: {
      src: "/assets/images/works/candela/candela-website-home-thumbnail.webp",
      alt: "Screenshot of Candela Website",
    },
    video: {
      src: "/assets/images/works/candela/candela-website-recording.mp4",
      title: "Candela website recording",
    },
  },
  {
    slug: "wonderland",
    title: "Wonderland: Last Kingdom",
    role: "UI Team Developer — End Game Interactive",
    category: "Game Development",
    to: "/work/wonderland",
    year: "2023",
    summary:
      "Fantasy action game UI systems, inventory flows, and responsive HUD widgets built in collaboration with the UI engineering team.",
    stack: ["Unity", "C#", "UI Architecture", "Motion"],
    image: {
      src: "/assets/images/works/wonderland/wonderland-game-thumbnail.webp",
      alt: "Screenshot of Wonderland: Last Kingdom video game",
    },
    video: {
      src: "/assets/images/works/wonderland/wonderland-game-trailer.mp4",
      title: "Wonderland: Last Kingdom video game recording",
    },
  },
  {
    slug: "helios-and-partners",
    title: "Helios and Partners",
    role: "Solo Developer — Helios Worldwide",
    category: "Web Development",
    to: "/work/helios-and-partners",
    year: "2024",
    summary:
      "Corporate and creative consultancy website blending structured architecture with subtle motion craft and multi-language readiness.",
    stack: ["Nuxt", "TypeScript", "GSAP", "Tailwind CSS"],
    image: {
      src: "/assets/images/works/helios-and-partners/helios-and-partners-website-home-thumbnail.webp",
      alt: "Screenshot of Helios and Partners website",
    },
    video: {
      src: "/assets/images/works/helios-and-partners/helios—and-partners-website-recording.mp4",
      title: "Helios and Partners website recording",
    },
  },
];

export const SERVICES: ServiceStack[] = [
  {
    title: "Landing",
    longTitle: "Landing Pages",
    number: "01",
    debut: "2019/20",
    position: "Goalkeeper",
    experience:
      "I've built a lot of these. The baseline is a page that does what you brought it in for and holds up on the detail. When it needs to go further than that, I can take it there.",
  },
  {
    title: "Web",
    longTitle: "Web Development",
    number: "04",
    debut: "2021/22",
    position: "Left Center Back",
    experience:
      "Multi-page sites built so the structure holds as the content grows. The CMS is set up for you to update it yourself, more than one language is on the table when the audience needs it, and navigation between pages stays continuous.",
  },
  {
    title: "Games",
    longTitle: "Game Development",
    number: "05",
    debut: "2021/22",
    position: "Right Center Back",
    experience:
      "A game that opens with a link. No install, no store, no update to download. It runs on anything with a browser and it can live inside your own site, which is why more people end up actually playing it.",
  },
  {
    title: "Design",
    longTitle: "Web Design",
    number: "06",
    debut: "2025/26",
    position: "Defensive Midfielder",
    experience:
      "For a straightforward site I design it and build it, so nothing gets lost between the two. When a project asks for more design than that, I bring in a designer I trust and put you in touch.",
  },
  {
    title: "Maintenance",
    longTitle: "Web Maintenance",
    number: "08",
    debut: "2021/22",
    position: "Box-to-box Midfielder",
    experience:
      "Keeping a site running after launch, on a CMS or in code. Large sites where the work is structure and scale, and creative ones where the custom parts need someone who can read them.",
  },
  {
    title: "Immersive",
    longTitle: "Immersive Experiences",
    number: "10",
    debut: "2020/21",
    position: "Playmaker",
    experience:
      "3D & 2D scenes, custom shaders, scroll and cursor-driven animation, and transitions between pages. It runs in the browser with nothing to install, and it is the difference between a page people skim and one they stay on.",
  },
  {
    title: "Webflow",
    longTitle: "Webflow Development",
    number: "09",
    debut: "2024/25",
    position: "Striker",
    experience:
      "Webflow sites at any size, from a landing to something large or something creative. The class and component system underneath is built to stay maintainable, the editor is good enough that you update the content yourself, and custom code covers whatever Webflow doesn't.",
  },
  {
    title: "Ecommerce",
    longTitle: "Ecommerce Development",
    number: "11",
    debut: "2020/21",
    position: "Striker",
    experience:
      "Shopify stores that don't stop at the theme. The commerce side is already solved by the platform, which leaves the experience, and that is where I am looking for projects: gamification, 3D product views, ecommerce that is not a catalog with a checkout attached.",
  },
];

export const EXPERIMENTS: ExperimentItem[] = [
  {
    title: "Pac-Man Audiovisualizer",
    description:
      "Two things I wanted to try: getting physics running with React Three Rapier, and seeing what a track's beats look like driving a 3D scene.",
    year: 2022,
    categories: ["React", "Three.js"],
    thumbnailUrl:
      "/assets/images/experiments/pacman-audiovisualizer/pacman-audiovisualizer-thumbnail-plane.webp",
    videoUrl:
      "/assets/images/experiments/pacman-audiovisualizer/pacman-audiovisualizer-recording-plane.mp4",
    experiment: "Pacman Audiovisualizer",
  },
  {
    title: "Takashi Murakami + p5.js",
    description:
      "Redoing a 3D idea in 2D with p5.js: Takashi Murakami's flowers falling across a canvas, random but still composed thanks to JSON variants.",
    year: 2026,
    categories: ["JavaScript", "p5.js"],
    thumbnailUrl:
      "/assets/images/experiments/takashi-murakami/takashi-murakami-thumbnail-plane.webp",
    videoUrl:
      "/assets/images/experiments/takashi-murakami/takashi-murakami-recording-plane.mp4",
    experiment: "Takashi Murakami",
  },
  {
    title: "Sneaker Editor",
    description:
      "Product visualization with a 3D sneaker editor for colors and materials, plus scrollytelling that animates the sneaker and a shader pattern behind it.",
    year: 2022,
    categories: ["React", "Three.js"],
    thumbnailUrl:
      "/assets/images/experiments/sneaker-editor/sneaker-editor-experiment-plane.webp",
    videoUrl:
      "/assets/images/experiments/sneaker-editor/sneaker-editor-recording-plane.mp4",
    experiment: "Sneaker Editor",
  },
  {
    title: "Qatar 2022",
    description:
      "A World Cup scene where I learned to render HTML on top of 3D. Picking a country animates the colors, the text and the player's UVs.",
    year: 2022,
    categories: ["React", "Three.js"],
    thumbnailUrl: "/assets/images/experiments/qatar-2022/qatar-experiment-plane.webp",
    videoUrl: "/assets/images/experiments/qatar-2022/qatar-recording-plane.mp4",
    experiment: "Qatar 2022",
  },
  {
    title: "Music Visualizer",
    description:
      "Practice rendering lots of mesh instances in React Three Fiber: peaches and banknotes falling nonstop, built around Eladio Carrión's 'Cheque'.",
    year: 2022,
    categories: ["React", "Three.js"],
    thumbnailUrl:
      "/assets/images/experiments/music-visualizer/music-visualizer-experiment-plane.webp",
    videoUrl:
      "/assets/images/experiments/music-visualizer/music-visualizer-recording-plane.mp4",
    experiment: "Music Visualizer",
  },
];

export const ABOUT_ITEMS: AboutSkillItem[] = [
  {
    title: "English",
    subtitle: "English Level B2-C1",
    stars: 4,
    image: { src: "/assets/images/about/england-flag.svg", alt: "England Flag" },
    imageMaxWidth: 14,
  },
  {
    title: "League of Legends",
    subtitle: "Bronze, yes I'm bad",
    stars: 1,
    image: {
      src: "/assets/images/about/ziggs-render.webp",
      alt: "Ziggs character of League of Legends",
    },
    imageMaxWidth: 16,
  },
  {
    title: "French",
    subtitle: "French Level A2-B1",
    stars: 2,
    image: { src: "/assets/images/about/france-flag.svg", alt: "France Flag" },
    imageMaxWidth: 14,
  },
  {
    title: "Creativity",
    subtitle: "Still leveling up",
    stars: 5,
    image: {
      src: "/assets/images/about/andres-salazar-football-badge-light-blue.svg",
      alt: "Andrés Salazar logo football badge",
    },
    imageMaxWidth: 10,
  },
  {
    title: "Traveling",
    subtitle: "Not enough yet",
    stars: 3,
    image: {
      src: "/assets/images/about/andres-salazar-traveling-pictures.webp",
      alt: "Pictures of Andrés Salazar's travels",
    },
    imageMaxWidth: 24,
  },
];

export const GLOBE_GROUP_COLORS = {
  red: "#ff0000",
  green: "#00875A",
  blue: "#0000ff",
  pink: "#C400C4",
} as const;

export const GLOBE_COUNTRIES: GlobeCountry[] = [
  { id: 1, code: "CO", group: "red", latitude: 4, longitude: -74, nameEn: "Colombia", nameEs: "Colombia" },
  { id: 2, code: "ES", group: "green", latitude: 40, longitude: -3.7, nameEn: "Spain", nameEs: "España" },
  { id: 3, code: "AR", group: "green", latitude: -34, longitude: -64, nameEn: "Argentina", nameEs: "Argentina" },
  { id: 4, code: "IT", group: "green", latitude: 42.5, longitude: 12.5, nameEn: "Italy", nameEs: "Italia" },
  { id: 5, code: "FR", group: "green", latitude: 46.5, longitude: 2.5, nameEn: "France", nameEs: "Francia" },
  { id: 6, code: "BE", group: "green", latitude: 50.5, longitude: 4.5, nameEn: "Belgium", nameEs: "Bélgica" },
  { id: 7, code: "CL", group: "green", latitude: -33, longitude: -71, nameEn: "Chile", nameEs: "Chile" },
  { id: 8, code: "US", group: "blue", latitude: 39, longitude: -98, nameEn: "United States", nameEs: "Estados Unidos" },
  { id: 9, code: "UK", group: "blue", latitude: 54, longitude: -2, nameEn: "United Kingdom", nameEs: "Reino Unido" },
  { id: 10, code: "MX", group: "pink", latitude: 23, longitude: -102, nameEn: "Mexico", nameEs: "México" },
  { id: 11, code: "MA", group: "pink", latitude: 32, longitude: -7, nameEn: "Morocco", nameEs: "Marruecos" },
  { id: 12, code: "SN", group: "pink", latitude: 14.5, longitude: -14.5, nameEn: "Senegal", nameEs: "Senegal" },
  { id: 13, code: "MG", group: "pink", latitude: -19, longitude: 47, nameEn: "Madagascar", nameEs: "Madagascar" },
  { id: 14, code: "JP", group: "pink", latitude: 36, longitude: 138, nameEn: "Japan", nameEs: "Japón" },
  { id: 15, code: "AU", group: "blue", latitude: -25, longitude: 134, nameEn: "Australia", nameEs: "Australia" },
  { id: 16, code: "NO", group: "pink", latitude: 61, longitude: 10, nameEn: "Norway", nameEs: "Noruega" },
  { id: 17, code: "DK", group: "pink", latitude: 56, longitude: 10, nameEn: "Denmark", nameEs: "Dinamarca" },
  { id: 18, code: "IS", group: "pink", latitude: 65, longitude: -19, nameEn: "Iceland", nameEs: "Islandia" },
  { id: 19, code: "TH", group: "pink", latitude: 15, longitude: 101, nameEn: "Thailand", nameEs: "Tailandia" },
  { id: 20, code: "VN", group: "pink", latitude: 16, longitude: 106, nameEn: "Vietnam", nameEs: "Vietnam" },
  { id: 21, code: "LB", group: "pink", latitude: 33.9, longitude: 36, nameEn: "Lebanon", nameEs: "Líbano" },
  { id: 22, code: "OM", group: "pink", latitude: 21, longitude: 57, nameEn: "Oman", nameEs: "Omán" },
  { id: 23, code: "PA", group: "green", latitude: 8.5, longitude: -80, nameEn: "Panama", nameEs: "Panamá" },
  { id: 24, code: "BR", group: "pink", latitude: -10, longitude: -52, nameEn: "Brazil", nameEs: "Brasil" },
  { id: 25, code: "IE", group: "blue", latitude: 53.4, longitude: -8, nameEn: "Ireland", nameEs: "Irlanda" },
];

export const COPY = {
  en: {
    nav: {
      skipToContent: "Skip to content",
      home: "Home",
      work: "Work",
      experiments: "Experiments",
      aboutMe: "About Me",
      extra: "Extra",
      faq: "FAQ",
      contact: "Contact",
      menu: "Menu",
      exploreLabel: "Explore",
      languageLabel: "Language",
      descriptionLabel:
        "Papan Namasudra, creative developer that builds interactive experiences and sites with craft.",
    },
    hero: {
      welcomeLabel: "Welcome to my website",
      title: "Creative developer",
      subtitle: "I build interactive experiences and sites with craft.",
      spinBallLabel: "Spin the ball",
      hoverBallLabel: "Click to view more",
    },
    works: {
      title: "Selected Projects",
      cta: "View All Projects",
      viewCaseStudy: "View Case Study",
    },
    techStack: {
      eyebrow: "What I do",
      title: "Services",
      description:
        "These are the services I offer, the work I like to focus on, and what we could build together.",
      clickToExplore: "Click to explore",
      positionLabel: "Position",
      debutLabel: "Debut",
    },
    experiments: {
      title: "Experiments",
      description:
        "Personal projects I have built to try an idea or learn something new, each one with a live demo.",
      cta: "View All Experiments",
      viewExperiment: "View Experiment",
      yearLabel: "Year",
      titleLabel: "Title",
      toolsLabel: "Tools",
    },
    about: {
      title: "About Me",
      subtitle: "Skills and !skills",
      description:
        "These are my skills, and some things I’m not that good at but enjoy. Not all of them are work-related.",
      cta: "View More About Me",
      skillsLabel: "Skill",
    },
    globe: {
      title: "Visited / Pending",
      description: "COUNTRIES WHERE I HAVE BEEN AND THAT I WOULD LIKE TO VISIT.",
      myCountry: "Colombia",
      alreadyVisited: "Already visited",
      wantToVisit: "Want to visit",
      noVisa: "Want to visit but I don't have a visa",
    },
    footer: {
      headline: "Let's build something people remember.",
      description:
        "Write me an email and tell me what you have in mind — I'll get back to you. And if you just want to see what I'm building, I'm on these too.",
    },
    contact: {
      eyebrow: "Contact",
      title: "Let's talk about our next project :D",
      namePlaceholder: "Name",
      emailPlaceholder: "Email",
      messagePlaceholder: "Tell me about your project...",
      send: "Send",
      sending: "Sending...",
      sent: "Sent!",
      successMessage: "Message sent! I'll get back to you soon.",
      socialCta: "If it's easier, write me on social instead.",
    },
    accessibility: {
      options: "Accessibility options",
      animations: "Animations",
      readableMode: "Readable Mode",
      sound: "Sound",
    },
  },
  es: {
    nav: {
      skipToContent: "Ir al contenido",
      home: "Inicio",
      work: "Proyectos",
      experiments: "Experimentos",
      aboutMe: "Sobre Mí",
      extra: "Extra",
      faq: "FAQ",
      contact: "Contacto",
      menu: "Menú",
      exploreLabel: "Explorar",
      languageLabel: "Idioma",
      descriptionLabel:
        "Papan Namasudra, desarrollador creativo que construye experiencias interactivas y sitios con detalle.",
    },
    hero: {
      welcomeLabel: "Bienvenido a mi sitio web",
      title: "Desarrollador creativo",
      subtitle: "Construyo experiencias interactivas y sitios con oficio.",
      spinBallLabel: "Gira el balón",
      hoverBallLabel: "Clic para ver más",
    },
    works: {
      title: "Proyectos Seleccionados",
      cta: "Ver Todos los Proyectos",
      viewCaseStudy: "Ver Caso",
    },
    techStack: {
      eyebrow: "Lo que hago",
      title: "Servicios",
      description:
        "Estos son los servicios que ofrezco, el trabajo en el que me enfoco y lo que podríamos construir juntos.",
      clickToExplore: "Clic para explorar",
      positionLabel: "Posición",
      debutLabel: "Debut",
    },
    experiments: {
      title: "Experimentos",
      description:
        "Proyectos personales que he construido para probar una idea o aprender algo nuevo, cada uno con demo en vivo.",
      cta: "Ver Todos los Experimentos",
      viewExperiment: "Ver Experimento",
      yearLabel: "Año",
      titleLabel: "Título",
      toolsLabel: "Herramientas",
    },
    about: {
      title: "Sobre Mí",
      subtitle: "Skills y !skills",
      description:
        "Estas son mis habilidades, y algunas cosas en las que no soy tan bueno pero disfruto.",
      cta: "Ver Más Sobre Mí",
      skillsLabel: "Habilidad",
    },
    globe: {
      title: "Visitados / Pendientes",
      description: "PAÍSES EN LOS QUE HE ESTADO Y LOS QUE ME GUSTARÍA VISITAR.",
      myCountry: "Colombia",
      alreadyVisited: "Ya visitado",
      wantToVisit: "Quiero visitar",
      noVisa: "Quiero visitar pero no tengo visa",
    },
    footer: {
      headline: "Construyamos algo que la gente recuerde.",
      description:
        "Escríbeme un correo y cuéntame qué tienes en mente — te responderé pronto. Y si solo quieres ver qué construyo, también estoy por aquí.",
    },
    contact: {
      eyebrow: "Contacto",
      title: "Hablemos de nuestro próximo proyecto :D",
      namePlaceholder: "Nombre",
      emailPlaceholder: "Correo",
      messagePlaceholder: "Cuéntame sobre tu proyecto...",
      send: "Enviar",
      sending: "Enviando...",
      sent: "¡Enviado!",
      successMessage: "¡Mensaje enviado! Te responderé pronto.",
      socialCta: "Si prefieres, escríbeme por redes sociales.",
    },
    accessibility: {
      options: "Opciones de accesibilidad",
      animations: "Animaciones",
      readableMode: "Modo Legible",
      sound: "Sonido",
    },
  },
} as const;
