/**
 * Content for /portfolio. Edit text, projects and roles here; the page reads everything from
 * this file. Screenshots live in /public/portfolio (720 x 1800 full-page captures).
 */

export type ProjectCategory = 'migration' | 'astro' | 'wordpress';

export interface PortfolioProject {
  title: string;
  category: ProjectCategory;
  /** What the site does, shown above the title. */
  type: string;
  summary: string;
  stack: string[];
  url: string;
  image: string;
}

export const PORTFOLIO = {
  /**
   * Draft: the page is visible in `pnpm dev` only. Production builds skip /portfolio and it
   * stays out of the sitemap. Set to false to publish (and add the header/footer links).
   */
  draft: true,

  intro:
    'Front-end tech lead at EnactOn Technologies. I build marketing sites and product interfaces in React, Astro and WordPress, and lead the developers who ship them.',

  categories: {
    migration: 'WordPress to Astro',
    astro: 'Built with Astro',
    wordpress: 'WordPress',
  } satisfies Record<ProjectCategory, string>,

  projects: [
    {
      title: 'ParkingMD',
      category: 'migration',
      type: 'Telehealth, handicap parking permits',
      summary:
        'Patients get a handicap parking permit evaluation online from licensed providers. Migrated from WordPress to Astro.',
      stack: ['Astro', 'Island architecture', 'On-page SEO'],
      url: 'https://parkingmd.com/',
      image: '/portfolio/parkingmd.webp',
    },
    {
      title: 'FMLADocs',
      category: 'migration',
      type: 'Telehealth, FMLA paperwork',
      summary:
        'Board-certified telehealth doctors complete FMLA certification paperwork online. Migrated from WordPress to Astro.',
      stack: ['Astro', 'Island architecture', 'On-page SEO'],
      url: 'https://fmladocs.com/',
      image: '/portfolio/fmladocs.webp',
    },
    {
      title: 'TintedMD',
      category: 'migration',
      type: 'Telehealth, vehicle tint exemptions',
      summary:
        'Drivers qualify for a medical window-tint exemption based on their condition. Migrated from WordPress to Astro.',
      stack: ['Astro', 'Island architecture', 'On-page SEO'],
      url: 'https://tintedmd.com/',
      image: '/portfolio/tintedmd.webp',
    },
    {
      title: 'LeafyRx',
      category: 'migration',
      type: 'Telehealth, medical marijuana cards',
      summary:
        'Patients connect with licensed providers online for evaluations and state-approved certifications. Migrated from WordPress to Astro.',
      stack: ['Astro', 'Island architecture', 'On-page SEO'],
      url: 'https://leafyrx.org/',
      image: '/portfolio/leafyrx.webp',
    },
    {
      title: 'HouseMaxxing',
      category: 'astro',
      type: 'Property tax appeals',
      summary:
        'Homeowners check their property tax savings in under a minute and the team files the appeal. Built from scratch in Astro.',
      stack: ['Astro', 'JavaScript', 'Responsive layout'],
      url: 'https://myhousemaxxing.com/',
      image: '/portfolio/myhousemaxxing.webp',
    },
    {
      title: 'GetMyDoctorNote',
      category: 'astro',
      type: 'Telehealth, doctor’s notes',
      summary:
        'Physician-signed doctor’s notes for work or school, requested fully online. Built from scratch in Astro.',
      stack: ['Astro', 'JavaScript', 'On-page SEO'],
      url: 'https://getmydoctornote.com/',
      image: '/portfolio/getmydoctornote.webp',
    },
    {
      title: 'Minimal',
      category: 'wordpress',
      type: 'Telehealth, weight management',
      summary:
        'Personalised, doctor-approved weight management programmes, with a shop and treatment pages. Built on WordPress.',
      stack: ['WordPress', 'Custom theme', 'JavaScript'],
      url: 'https://joinminimal.com/',
      image: '/portfolio/joinminimal.webp',
    },
    {
      title: 'Wellness Wag',
      category: 'wordpress',
      type: 'Telehealth, ESA letters',
      summary:
        'Emotional support animal letters from licensed therapists after a clinical evaluation. Built on WordPress.',
      stack: ['WordPress', 'Custom theme', 'JavaScript'],
      url: 'https://wellnesswag.com/',
      image: '/portfolio/wellnesswag.webp',
    },
    {
      title: 'Leafy DOC',
      category: 'wordpress',
      type: 'Telehealth, medical marijuana cards',
      summary:
        'Patients apply for a medical marijuana card online with licensed doctors and same-day certification. Built on WordPress.',
      stack: ['WordPress', 'Custom theme', 'JavaScript'],
      url: 'https://leafydoc.com/',
      image: '/portfolio/leafydoc.webp',
    },
  ] satisfies PortfolioProject[],

  process: [
    {
      title: 'Review the design',
      body: 'Before writing code I go through the Figma file: components, spacing, type styles, hover and empty states, and the breakpoints the design does not show. Questions get asked up front, not after launch.',
      outputs: ['Component list', 'Open questions', 'Responsive plan'],
    },
    {
      title: 'Build and test',
      body: 'Semantic HTML, clean components and styles that match the design. I test across browsers and devices, check keyboard access and contrast, and measure Core Web Vitals before anything goes live.',
      outputs: ['Staging link', 'Cross-browser checks', 'Performance report'],
    },
    {
      title: 'Launch and hand off',
      body: 'I deploy, set up on-page SEO and redirects, then hand over a site your team can edit without calling me, with short notes on how it is built.',
      outputs: ['Live site', 'SEO basics', 'Handover notes'],
    },
  ],

  experience: [
    {
      role: 'Tech Lead',
      company: 'EnactOn Technologies',
      start: 'Oct 2026',
      end: 'Present',
      points: [
        'Oversee front-end delivery across React, Astro and WordPress projects.',
        'Guide technical decisions and review code for the front-end team.',
        'Mentor developers on performance, accessibility and maintainable CSS.',
      ],
    },
    {
      role: 'Junior Front-End Developer',
      company: 'EnactOn Technologies',
      start: 'Jun 2024',
      end: 'Sep 2026',
      points: [
        'Launched high-performance marketing sites with WordPress, React and Astro.',
        'Used Astro island architecture to ship less JavaScript and improve Core Web Vitals.',
        'Built custom WordPress themes and plugins in JavaScript and PHP.',
        'Turned UI/UX designs into interactive features, with on-page SEO built in.',
        'Introduced AI-assisted workflows to speed up routine development work.',
      ],
    },
    {
      role: 'Front-End Developer Intern',
      company: 'EnactOn Technologies',
      start: 'Feb 2023',
      end: 'Aug 2023',
      points: [
        'Built interfaces in HTML, CSS and JavaScript.',
        'Fixed cross-browser issues and maintained client sites.',
        'Worked in a Git-based team workflow.',
      ],
    },
  ],

  education: [
    {
      degree: 'B.E. Computer Engineering',
      school: 'Gujarat Technological University',
      detail: '2021 – 2023, CGPA 7.67',
    },
    {
      degree: 'Diploma in Computer Engineering',
      school: 'Mahavir Swami Polytechnic',
      detail: '2017 – 2020, CGPA 8.02',
    },
  ],

  skills: [
    {
      name: 'Front-end',
      blurb: 'Component-based interfaces that load fast and work with a keyboard.',
      items: ['React.js', 'Astro.js', 'JavaScript (ES6+)', 'HTML5', 'CSS3', 'CSS Grid and Flexbox'],
    },
    {
      name: 'Styling',
      blurb: 'Styles that match the Figma file, from spacing to hover states.',
      items: ['Tailwind CSS', 'SCSS / SASS', 'Bootstrap'],
    },
    {
      name: 'WordPress',
      blurb: 'Themes and plugins your team can edit without calling a developer.',
      items: [
        'Custom themes',
        'Child themes',
        'Custom plugins (JS and PHP)',
        'Bricks, Kadence, Avada',
        'WPBakery, Elementor',
      ],
    },
    {
      name: 'Design to code',
      blurb: 'Figma frames turned into responsive, SEO-ready pages.',
      items: ['Figma to web', 'Responsive layouts', 'On-page SEO', 'Core Web Vitals'],
    },
    {
      name: 'Tools and workflow',
      blurb: 'Git-based teamwork, with AI-assisted workflows for routine work.',
      items: ['Git and GitHub', 'NPM', 'VS Code', 'AI-assisted coding and automation'],
    },
    { name: 'Languages', blurb: '', items: ['English', 'Hindi', 'Gujarati', 'Urdu'] },
  ],

  review: {
    source: 'Upwork',
    project: 'Jr. Web Developer',
    date: 'Sep 2023',
    rating: 4.65,
    quote:
      'Zakariya did what was requested of him in a timely manner. I’m sure he will grow into an excellent developer.',
  },
};
