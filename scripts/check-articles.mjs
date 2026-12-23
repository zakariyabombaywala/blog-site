#!/usr/bin/env node
/**
 * Editorial quality gate for new articles. The daily publishing routine runs it before every
 * push; anything reported as an ERROR must be fixed (or the article dropped).
 *
 *   pnpm check:articles src/content/blog/my-post.md [...more files]
 *   pnpm check:articles --since origin/main     # every post added or changed since a git ref
 *
 * The content schema (src/content.config.ts) is still enforced separately by `pnpm check`
 * and `pnpm build`; this script checks what a schema can't: length, structure, sourcing,
 * links, duplicates and writing quality.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, extname, join, normalize } from 'node:path';
import { parse as parseYaml } from 'yaml';

const BLOG_DIR = 'src/content/blog';
const categories = JSON.parse(readFileSync('src/content/categories.json', 'utf8'));
const categoryIds = new Set(categories.map((c) => c.id));

/** Phrases that read as machine-written filler. Matched case-insensitively. */
const BANNED_PHRASES = [
  'delve',
  "in today's fast-paced",
  'in today’s fast-paced',
  'in the ever-evolving',
  'ever-changing landscape',
  "it's important to note",
  'it’s important to note',
  'it is important to note',
  'in conclusion',
  'in summary',
  'unlock the power',
  'unleash',
  'harness the power',
  'game-changer',
  'game changer',
  'navigate the complexities',
  'tapestry',
  'embark on',
  'a testament to',
  'elevate your',
  'in the realm of',
  'look no further',
  'buckle up',
  'without further ado',
  'whether you’re a seasoned',
  "whether you're a seasoned",
  'revolutionize',
  'as an ai',
  'as a language model',
];

/** The byline is the publication, so the text must not claim personal, hands-on experience. */
const FIRST_PERSON_EXPERIENCE = [
  /\bI (?:tested|tried|used|bought|spent|visited|interviewed|personally)\b/i,
  /\bin my (?:experience|testing|opinion)\b/i,
  /\bwe (?:tested|tried|bought|spent \d)/i,
  /\bmy (?:wife|husband|kids|friend|doctor|clients?)\b/i,
];

const YMYL_CATEGORIES = new Set(['finance', 'health']);
const DISCLAIMER =
  /not (?:financial|medical|investment|legal|professional) advice|consult (?:a|an|your) (?:qualified|licensed|doctor|professional|financial|healthcare)/i;

// ---------------------------------------------------------------------------
// Inputs
// ---------------------------------------------------------------------------
const args = process.argv.slice(2);
let files = args.filter((a) => !a.startsWith('--'));
const sinceIndex = args.indexOf('--since');
if (sinceIndex !== -1) {
  const ref = args[sinceIndex + 1] ?? 'origin/main';
  files = execFileSync('git', ['diff', '--name-only', '--diff-filter=AM', ref, '--', BLOG_DIR], {
    encoding: 'utf8',
  })
    .split('\n')
    .concat(
      execFileSync('git', ['ls-files', '--others', '--exclude-standard', BLOG_DIR], {
        encoding: 'utf8',
      }).split('\n'),
    )
    .filter((f) => /\.md$/.test(f));
  files = [...new Set(files)];
}
if (files.length === 0) {
  console.log('No articles to check.');
  process.exit(0);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function readPost(file) {
  const raw = readFileSync(file, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { file, data: null, body: raw };
  return { file, data: parseYaml(match[1]) ?? {}, body: match[2] };
}

const slugOf = (file) => basename(file, extname(file));
const words = (text) =>
  text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
const titleWords = (title) =>
  new Set(
    String(title)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3),
  );
const similarity = (a, b) => {
  const inter = [...a].filter((w) => b.has(w)).length;
  return inter / Math.max(1, Math.min(a.size, b.size));
};

// Every existing post (for duplicate and internal-link checks).
const allPosts = readdirSync(BLOG_DIR)
  .filter((f) => /\.md$/.test(f))
  .map((f) => readPost(join(BLOG_DIR, f)))
  .filter((p) => p.data);
// Sites that publish competing blogs or aggregated content: never link them.
const COMPETITOR_HOSTS =
  /(^|\.)(medium\.com|dev\.to|hashnode\.dev|substack\.com|css-tricks\.com|smashingmagazine\.com|freecodecamp\.org|geeksforgeeks\.org|w3schools\.com|hackernoon\.com|towardsdatascience\.com|blogspot\.com|wordpress\.com)$/i;

const knownPaths = new Set([
  '/',
  '/blog',
  '/categories',
  '/tags',
  '/about',
  '/hire',
  ...categories.map((c) => `/${c.id}`),
  ...allPosts.map((p) => `/${p.data.category}/${slugOf(p.file)}`),
]);

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------
let errorCount = 0;

for (const file of files) {
  const errors = [];
  const warnings = [];
  const error = (msg) => errors.push(msg);
  const warn = (msg) => warnings.push(msg);

  if (!existsSync(file)) {
    console.log(`\n✖ ${file}\n  ERROR  file not found`);
    errorCount++;
    continue;
  }
  const post = readPost(file);
  const { data, body } = post;
  const slug = slugOf(file);

  if (!data) {
    error('missing frontmatter block');
  } else {
    // Frontmatter — title/description are on-page; metaTitle/metaDescription are SEO.
    const title = String(data.title ?? '');
    const description = String(data.description ?? '');
    const metaTitle = String(data.metaTitle ?? '');
    const metaDescription = String(data.metaDescription ?? '');
    if (!title) error('missing title (on-page H1)');
    if (!description) error('missing description (on-page excerpt)');
    if (!metaTitle) error('missing metaTitle (SEO <title>)');
    if (!metaDescription) error('missing metaDescription (SEO meta description)');
    for (const [field, value] of Object.entries({
      title,
      description,
      metaTitle,
      metaDescription,
    })) {
      if (value.includes('—')) error(`${field} contains an em dash (—); rephrase without it`);
    }
    if (metaTitle === title) error('metaTitle must differ from title');
    if (metaDescription === description) error('metaDescription must differ from description');
    if (metaTitle.length < 30 || metaTitle.length > 70)
      error(`metaTitle is ${metaTitle.length} chars; keep it 30–70 so it is not cut off in Google`);
    if (metaDescription.length < 110 || metaDescription.length > 165)
      error(`metaDescription is ${metaDescription.length} chars; aim for 120–160`);
    const coverAlt = String(data.coverAlt ?? '');
    if (!coverAlt) error('missing coverAlt (required): describe the cover and name the topic');
    else if (coverAlt.length > 240)
      error(`coverAlt is ${coverAlt.length} chars; keep it under 240`);
    if (!categoryIds.has(data.category))
      error(`category "${data.category}" is not in src/content/categories.json`);
    if (!Array.isArray(data.tags) || data.tags.length < 2 || data.tags.length > 5)
      error('use 2–5 tags');
    if (data.draft) warn('draft: true — it will not be published');
    if (!data.pubDate) error('missing pubDate');

    // Slug and duplicates
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) error(`file name "${slug}" must be kebab-case`);
    if (slug.length > 70) error(`file name is ${slug.length} chars; keep the slug under 70`);
    if (/\b20\d\d\b/.test(slug) && !/\b20\d\d\b/.test(title) && !/\b20\d\d\b/.test(metaTitle))
      warn('slug contains a year the title does not — slugs should stay evergreen');
    const mine = titleWords(metaTitle);
    for (const other of allPosts) {
      if (other.file.replace(/\\/g, '/') === file.replace(/\\/g, '/')) continue;
      if (slugOf(other.file) === slug) error(`slug "${slug}" already exists`);
      const score = similarity(mine, titleWords(other.data.metaTitle ?? other.data.title));
      if (score >= 0.75)
        error(
          `metaTitle is too close to an existing post: "${other.data.metaTitle ?? other.data.title}"`,
        );
      else if (score >= 0.5)
        warn(
          `metaTitle overlaps with "${other.data.metaTitle ?? other.data.title}" — make sure the angle is different`,
        );
    }

    // YMYL disclaimer
    if (YMYL_CATEGORIES.has(data.category) && !DISCLAIMER.test(body))
      error(
        `${data.category} articles need a short "not ${data.category === 'health' ? 'medical' : 'financial'} advice" note`,
      );
  }

  // Body length and structure
  const count = words(body).length;
  if (count < 1000) error(`only ${count} words; write at least 1,000 (1,200–1,800 is the target)`);
  else if (count < 1200) warn(`${count} words; 1,200–1,800 is the target`);
  if (count > 2600) warn(`${count} words; consider tightening`);
  if (/^#\s/m.test(body))
    error('do not use a level-1 heading (#) in the body; the title is the H1');
  const h2 = (body.match(/^##\s/gm) ?? []).length;
  if (h2 < 3) error(`only ${h2} sections (##); use at least 3 descriptive H2 headings`);

  // Page-one targeting: primaryKeyword placement and stuffing (see automation/skills/quillyst-rank-plan).
  const keyword =
    typeof data?.primaryKeyword === 'string' ? data.primaryKeyword.trim().toLowerCase() : '';
  if (!keyword) {
    if (data && String(data.pubDate) > '2026-12-10')
      error('set primaryKeyword (the exact search query from quillyst-rank-plan)');
  } else {
    const STOP = new Set([
      'a',
      'an',
      'the',
      'and',
      'or',
      'of',
      'to',
      'in',
      'on',
      'for',
      'is',
      'are',
      'how',
      'what',
      'why',
      'with',
      'vs',
      'your',
      'you',
      'it',
      'do',
      'does',
      'can',
    ]);
    const norm = (t) =>
      String(t)
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ');
    // Compare word stems (first 5 letters) so plurals and small variants still match.
    const stems = (t) =>
      norm(t)
        .split(/\s+/)
        .filter((w) => w && !STOP.has(w))
        .map((w) => w.slice(0, 5));
    const main = [...new Set(stems(keyword))];
    const share = (text) => {
      const have = new Set(stems(text));
      return main.length ? main.filter((w) => have.has(w)).length / main.length : 1;
    };
    if (share(data.metaTitle ?? '') < 1)
      error(
        `metaTitle must contain the primary keyword "${keyword}" (all its main words), ideally near the start`,
      );
    const first100 = words(body).slice(0, 100).join(' ');
    if (share(first100) < 1) error(`use the primary keyword "${keyword}" in the first 100 words`);
    const h2s = [...body.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1]);
    if (!h2s.some((h) => share(h) >= 0.6))
      warn(`no H2 contains the primary keyword "${keyword}" or a close variant`);
    if (share(slug.replace(/-/g, ' ')) < 0.5)
      warn(`slug "${slug}" is missing most of the primary keyword's main words`);
    const phrase = norm(keyword).replace(/\s+/g, ' ').trim();
    const hits = (' ' + norm(body).replace(/\s+/g, ' ') + ' ').split(' ' + phrase + ' ').length - 1;
    const density = count ? (hits * phrase.split(' ').length * 100) / count : 0;
    if (density > 3)
      error(`primary keyword density ${density.toFixed(1)}% looks stuffed; keep it under ~1.5%`);
    else if (density > 2)
      warn(`primary keyword density ${density.toFixed(1)}% is high; aim for 0.5–1.5%`);
    if (!hits)
      warn(
        `the exact phrase "${keyword}" never appears in the body; use it at least once naturally`,
      );
  }

  // Links
  const links = [...body.matchAll(/\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)].map((m) => m[1]);
  const internal = links.filter((href) => href.startsWith('/'));
  const isAffiliate = (href) =>
    /^https?:\/\/(?:www\.)?(?:amazon\.[a-z.]+|amzn\.[a-z]+)\//i.test(href);
  const affiliate = links.filter(isAffiliate);
  // Affiliate links are not sources, so they don't count towards the source minimum.
  const external = links.filter(
    (href) => /^https:\/\//.test(href) && !href.includes('quillyst.com') && !isAffiliate(href),
  );
  if (internal.length < 3 || internal.length > 4)
    error(`${internal.length} internal links; link 3–4 related Quillyst pages`);
  for (const href of internal) {
    const path = href.split('#')[0].replace(/\/+$/, '') || '/';
    if (!knownPaths.has(path)) error(`internal link ${href} does not match an existing page`);
  }
  if (external.length < 2 || external.length > 3)
    error(`${external.length} external links; use 2–3 authoritative sources (max 3)`);
  for (const href of external) {
    let host = '';
    try {
      host = new URL(href).hostname.replace(/^www\./, '');
    } catch {}
    if (COMPETITOR_HOSTS.test(host))
      error(`external link ${href} points to a competitor or content site; cite primary sources`);
  }
  // New posts need a unique realistic photo cover (illustrations repeat across the site).
  // cover in frontmatter is a relative path string before Astro resolves it.
  if (data && String(data.pubDate) >= '2026-12-09') {
    const coverPath = typeof data.cover === 'string' ? data.cover.trim() : '';
    if (!coverPath) {
      error(
        'set cover to a unique photo at ../../assets/blog/<slug>.jpg (or .webp); illustrations are not allowed for new posts',
      );
    } else {
      if (data.illustration) {
        error('remove illustration when cover is set; new posts use realistic photos only');
      }
      const coverFile = normalize(join(dirname(file), coverPath));
      if (!existsSync(coverFile)) {
        error(`cover file not found: ${coverPath} (expected under src/assets/blog/)`);
      }
      const coverBase = basename(coverPath);
      for (const other of allPosts) {
        if (slugOf(other.file) === slug) continue;
        const otherCover = typeof other.data.cover === 'string' ? other.data.cover : '';
        if (otherCover && basename(otherCover) === coverBase) {
          error(`cover file "${coverBase}" is already used by another post; pick a unique image`);
        }
      }
      if (!/assets\/blog\//.test(coverPath.replace(/\\/g, '/'))) {
        warn('cover should live under src/assets/blog/ for consistent asset management');
      }
    }
  } else if (data && String(data.pubDate) >= '2026-12-02') {
    // Legacy window: unique coverHue + illustration still accepted.
    if (typeof data.coverHue !== 'number') error('set coverHue (0–360) so the cover is unique');
    else if (
      allPosts.some(
        (o) =>
          slugOf(o.file) !== slug &&
          o.data.coverHue === data.coverHue &&
          (o.data.illustration ?? o.data.category) === (data.illustration ?? data.category),
      )
    )
      error(
        `another post already uses coverHue ${data.coverHue} with this illustration; pick a different hue`,
      );
  }
  // Visuals inside the body (see automation/skills/quillyst-article-visuals). Code is excluded.
  const visuals = [
    ...body
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`[^`\n]*`/g, ' ')
      .matchAll(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g),
  ].map((m) => ({ alt: m[1].trim(), src: m[2] }));
  if (data && String(data.pubDate) >= '2026-12-24' && !visuals.length)
    error('add at least 1 useful visual inside the article (quillyst-article-visuals)');
  if (visuals.length > 3) warn(`${visuals.length} visuals in the body; 1–3 is the target`);
  for (const { alt, src } of visuals) {
    if (alt.length < 40 || alt.length > 220)
      error(`alt text for ${src} is ${alt.length} chars; describe its main point in 40–220`);
    if (!/^\.\.\/\.\.\/assets\/blog\//.test(src)) {
      error(`visual ${src} must be a local file under ../../assets/blog/`);
      continue;
    }
    const visualFile = normalize(join(dirname(file), src));
    if (!existsSync(visualFile)) {
      error(`visual not found: ${src}`);
      continue;
    }
    if (!basename(src).startsWith(`${slug}-`))
      error(`name visual ${src} "${slug}-<what-it-shows>"`);
    if (extname(src) !== '.svg') continue;
    const svg = readFileSync(visualFile, 'utf8');
    if (!/viewBox="0 0 600 \d+"/.test(svg)) error(`${src} must use viewBox="0 0 600 <height>"`);
    if (/<script|<foreignObject|(?:href|src)="(?!#)|url\((?!["']?#)|@import/i.test(svg))
      error(`${src} must not contain scripts or load external files`);
    if (svg.includes('—')) error(`${src} contains an em dash (—)`);
    const sizes = [...svg.matchAll(/font-size\s*[=:]\s*["']?([\d.]+)/g)].map((m) => Number(m[1]));
    const smallest = Math.min(...sizes);
    if (smallest < 20) error(`${src} has ${smallest}px text; use 20 or more so phones can show it`);
    const unsized = [...svg.matchAll(/<text\b[^>]*>/g)].filter((m) => !/font-size/.test(m[0]));
    if (unsized.length) error(`${src} has ${unsized.length} <text> without a font-size attribute`);
  }
  if (links.some((href) => href.startsWith('http://'))) warn('use https links');

  // Affiliate (Amazon) links: see "Affiliate links" in automation/daily-articles.md.
  if (affiliate.length) {
    if (data && YMYL_CATEGORIES.has(data.category))
      error(`no affiliate links in ${data.category} articles`);
    if (affiliate.length > 6)
      error(`${affiliate.length} Amazon links; recommend at most 6 products per article`);
    for (const href of affiliate) {
      const ok =
        /^https:\/\/www\.amazon\.in\/dp\/[A-Z0-9]{10}\/?(?:\?.*)?$/.test(href) ||
        /^https:\/\/amzn\.to\/\w+$/.test(href);
      if (!ok)
        error(
          `Amazon link ${href} must be https://www.amazon.in/dp/<ASIN> (the tag is added automatically)`,
        );
      if (/[?&]tag=(?!quillyst-21\b)/.test(href))
        error(`Amazon link ${href} uses someone else's tag`);
    }
    const priced = body.match(/(?:₹|\bRs\.?|\bINR)\s?\d[\d,]*/);
    if (priced)
      error(
        `mentions a price ("${priced[0]}") in an article with Amazon links; Amazon forbids static prices`,
      );
    const rated = body.match(/\b[0-5](?:\.\d)?\s?(?:out of 5|\/\s?5|stars?)\b/i);
    if (rated) error(`mentions a star rating ("${rated[0]}"); do not copy Amazon ratings`);
    if (/best[- ]?seller|lowest price|best price|deal of the day/i.test(body))
      error('avoid sales claims such as "bestseller", "lowest price" or "deal"');
  }

  // Writing quality
  const lower = body.toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (lower.includes(phrase)) error(`filler phrase "${phrase}" — rewrite in plain words`);
  }
  for (const pattern of FIRST_PERSON_EXPERIENCE) {
    const hit = body.match(pattern);
    if (hit)
      error(
        `claims personal experience ("${hit[0]}"); the byline is the publication, so report, don't invent`,
      );
  }
  // House style: no em dashes anywhere in article text (code blocks and inline code excepted).
  const prose = body.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ');
  const emDashes = (prose.match(/—/g) ?? []).length;
  if (emDashes)
    error(
      `${emDashes} em dash(es) (—) in the body; use a comma, colon, parentheses or a new sentence instead`,
    );
  const sentences = body
    .replace(/```[\s\S]*?```/g, '')
    .split(/(?<=[.!?])\s+/)
    .map((s) => words(s).length)
    .filter((n) => n > 2);
  if (sentences.length > 20) {
    const mean = sentences.reduce((a, b) => a + b, 0) / sentences.length;
    const sd = Math.sqrt(sentences.reduce((a, n) => a + (n - mean) ** 2, 0) / sentences.length);
    if (sd < 5)
      warn(`sentence lengths are very uniform (σ≈${sd.toFixed(1)}); mix short and long sentences`);
    if (mean > 26) warn(`average sentence is ${mean.toFixed(0)} words; break long sentences up`);
  }

  // Report
  const status = errors.length ? '✖' : '✔';
  console.log(
    `\n${status} ${file}  (${count} words, ${h2} sections, ${internal.length} internal / ${external.length} external links)`,
  );
  for (const msg of errors) console.log(`  ERROR  ${msg}`);
  for (const msg of warnings) console.log(`  warn   ${msg}`);
  errorCount += errors.length;
}

console.log(
  errorCount ? `\n${errorCount} error(s). Fix them before publishing.` : '\nAll articles passed.',
);
process.exit(errorCount ? 1 : 0);
