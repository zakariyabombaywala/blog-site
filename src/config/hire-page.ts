/**
 * Content for /hire. Edit copy here; src/pages/hire.astro only lays it out.
 *
 * Rules for this file: every claim must be true and checkable. Projects, roles and dates come
 * from the CV and src/config/portfolio.ts. Never add invented clients, reviews, numbers or
 * prices. Sections marked PLACEHOLDER stay hidden on the page until you fill them in.
 */
import type { IconName } from '@/components/ui/icons';

export interface HireOffer {
  id: string;
  icon: IconName;
  title: string;
  /** Who it is for, in one line. */
  forWho: string;
  included: string[];
  /** PLACEHOLDER: a real "from" price, e.g. 'From $600'. Leave undefined to show "Fixed quote". */
  priceFrom?: string;
  /** Typical timeline, kept vague on purpose until real numbers are agreed. */
  timeline: string;
  featured?: boolean;
}

export interface HireTestimonial {
  quote: string;
  name: string;
  /** Role and company, e.g. 'Founder, Acme'. */
  detail: string;
  /** Where the review can be checked, e.g. 'Upwork' or 'LinkedIn'. */
  source: string;
}

export const HIRE_PAGE = {
  /** Hero headline in three parts; the middle part is set in the italic serif. */
  headline: 'Websites that load fast,',
  headlineAccent: 'rank well',
  headlineEnd: 'and bring in clients.',
  intro:
    'I turn Figma designs into React, Astro and WordPress sites that load fast, hold their layout on every screen and are easy for your team to edit. I have shipped nine client sites, including four WordPress sites I rebuilt in Astro.',

  /** Facts only. Each one can be checked on this page or the CV. */
  proof: [
    { value: '9', label: 'client sites shipped' },
    { value: '4', label: 'WordPress sites rebuilt in Astro' },
    { value: '2+ yrs', label: 'building production websites' },
    { value: 'Tech Lead', label: 'front-end, EnactOn Technologies' },
  ],

  /** Featured case study. Built from the four migration projects in portfolio.ts. */
  caseStudy: {
    eyebrow: 'Case study',
    title: 'Four telehealth sites moved from WordPress to Astro',
    summary:
      'ParkingMD, FMLADocs, TintedMD and LeafyRx each ran on WordPress. I rebuilt them in Astro so pages are served as static HTML and ship only the JavaScript an interactive part needs.',
    did: [
      'Rebuilt every page as Astro components',
      'Used island architecture so only interactive parts load JavaScript',
      'Built on-page SEO into every page',
      'Kept the sites responsive and consistent across Chrome, Safari and Firefox',
    ],
    /**
     * PLACEHOLDER: real before/after numbers (PageSpeed score, LCP, page weight) from your own
     * measurements. The results row stays hidden while this list is empty.
     */
    results: [] as { value: string; label: string }[],
  },

  offers: [
    {
      id: 'landing',
      icon: 'zap',
      title: 'Landing page',
      forWho: 'One focused page for a launch, an offer or ad traffic.',
      included: [
        'Built from your Figma design, responsive on every screen',
        'Contact or lead form connected to your inbox or CRM',
        'Speed, meta tags and Open Graph set up',
        'Analytics and conversion tracking (GA4, GTM or PostHog)',
      ],
      timeline: 'Usually a few days',
    },
    {
      id: 'website',
      icon: 'layout',
      title: 'Business website',
      forWho: 'A multi-page site your team can update without a developer.',
      included: [
        'React, Astro or WordPress, whichever fits your team',
        'Editable sections and a short handover walkthrough',
        'Technical SEO: schema, sitemaps, clean URLs',
        'Tested in Chrome, Safari and Firefox on desktop and phone',
      ],
      timeline: 'Usually a few weeks',
      featured: true,
    },
    {
      id: 'migration',
      icon: 'globe',
      title: 'WordPress to Astro',
      forWho: 'Keep your content and rankings, lose the slow theme and plugins.',
      included: [
        'Every URL kept or permanently redirected',
        'Titles, descriptions and structured data carried over',
        'Static, fast pages with less JavaScript',
        'Search Console checked after launch',
      ],
      timeline: 'Depends on page count',
    },
  ] as HireOffer[],

  /** Smaller jobs, shown as a compact row under the main offers. */
  extras: [
    {
      icon: 'code',
      title: 'React front-ends',
      text: 'Component-based interfaces for web apps and dashboards.',
    },
    {
      icon: 'globe',
      title: 'Custom WordPress',
      text: 'Custom and child themes, plugin work in PHP and JS, Bricks, Kadence, Elementor.',
    },
    {
      icon: 'sparkles',
      title: 'Speed and SEO fixes',
      text: 'Core Web Vitals, schema markup and technical SEO on an existing site.',
    },
    {
      icon: 'plug',
      title: 'Automation',
      text: 'Forms, CRMs and tools connected so leads and data flow on their own.',
    },
  ] satisfies { icon: IconName; title: string; text: string }[],

  /** What every project includes, whatever the size. */
  standards: [
    {
      icon: 'layout',
      title: 'True to your design',
      text: 'Spacing, type and hover states match the Figma file, including the breakpoints it does not show.',
    },
    {
      icon: 'zap',
      title: 'Fast by default',
      text: 'Core Web Vitals planned from the first commit, not patched in after launch.',
    },
    {
      icon: 'search',
      title: 'Built to be found',
      text: 'Semantic HTML, meta and Open Graph tags, JSON-LD schema and sitemaps.',
    },
    {
      icon: 'check',
      title: 'Accessible',
      text: 'Keyboard access, visible focus and readable contrast checked before launch.',
    },
    {
      icon: 'file-check',
      title: 'Reviewed code',
      text: 'The same code review standard I hold my team to as a tech lead.',
    },
    {
      icon: 'key',
      title: 'Yours to keep',
      text: 'All code, files and accounts are yours, with notes on how the site is built.',
    },
  ] satisfies { icon: IconName; title: string; text: string }[],

  process: [
    {
      title: 'Free project plan',
      text: 'Send your Figma file, current site or a short brief. You get scope, stack, timeline and a fixed quote in writing.',
    },
    {
      title: 'Kick-off',
      text: 'We agree the plan and the first milestone. On Upwork, payment is held in escrow until you approve.',
    },
    {
      title: 'Build with previews',
      text: 'I build in stages and share a working preview link, so you can give feedback early.',
    },
    {
      title: 'Launch and handover',
      text: 'Tested on real devices and browsers, deployed, then walked through so your team can edit it.',
    },
  ],

  /**
   * PLACEHOLDER: real client reviews, copied word for word with the client's permission. The
   * reviews section is hidden while this list is empty. Never paraphrase or invent a review.
   */
  testimonials: [] as HireTestimonial[],

  faq: [
    {
      question: 'How much does a website cost?',
      answer:
        'It depends on the number of pages, the design and any integrations. After a free review of your design or brief, you get a fixed quote in writing before any work starts.',
    },
    {
      question: 'How long does a project take?',
      answer:
        'A landing page usually takes a few days and a multi-page site a few weeks. Your project plan includes a timeline with milestones and preview dates.',
    },
    {
      question: 'Can you move my WordPress site to Astro without losing SEO?',
      answer:
        'Yes. I keep your URLs or add permanent redirects, carry over titles, descriptions and structured data, and check Search Console after launch. I have done this for four live sites.',
    },
    {
      question: 'Will my team be able to edit the site?',
      answer:
        'Yes. On WordPress you get editable sections in the builder you prefer. On Astro, content lives in simple files or a headless CMS, and you get a short walkthrough at handover.',
    },
    {
      question: 'Do I have to hire you through Upwork?',
      answer:
        'No. You can start with the form on this page or by email. If we go ahead, running the contract through Upwork keeps your payments protected in escrow.',
    },
    {
      question: 'Which time zones do you work with?',
      answer:
        'I am based in India (IST) and work with clients in the US, UK, EU and Australia, with overlapping hours for calls and quick replies to messages.',
    },
    {
      question: 'Do you help after launch?',
      answer:
        'Yes. Fixes, content updates and new features can be arranged as hourly or ongoing work.',
    },
  ],
};
