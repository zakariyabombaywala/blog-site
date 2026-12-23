#!/usr/bin/env node
/**
 * Picks the category the publishing routine must write in next, so articles rotate across
 * every active category instead of drifting towards whatever is trending in tech.
 *
 *   pnpm next:category                  # the category that is due
 *   pnpm next:category --skip ai,health # the next one after skipping these (no topic found)
 *   pnpm next:category --list           # the full rotation order with reasons
 *   pnpm next:category --run morning    # force the run (default: morning if UTC hour < 6)
 *   pnpm next:category --any            # ignore the core-category focus below
 *
 * Core focus (owner decision, 2026-12-23): web development, design and AI workflows for
 * developers are the site's core. The MORNING run (the only scheduled one) writes in whichever
 * of them is most due, so each gets about one of the three weekly posts; an EVENING run would
 * rotate through the other categories. Either run falls back to the other group only when
 * every category in its own group is skipped or already published today.
 *
 * Order: categories that have never had a post first, then the one whose latest post is
 * oldest; ties go to the one with fewer posts in the last 14 days, then to the order in
 * src/content/categories.json. The category of any article published today is skipped.
 * Categories with `"active": false` in categories.json are left out of the rotation.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';

const BLOG_DIR = 'src/content/blog';
const DAY = 86_400_000;

const args = process.argv.slice(2);
const skipIndex = args.indexOf('--skip');
const skip = new Set(
  skipIndex === -1 ? [] : (args[skipIndex + 1] ?? '').split(',').filter(Boolean),
);
const listAll = args.includes('--list');

const CORE = ['web-development', 'design', 'ai'];
const runIndex = args.indexOf('--run');
const run =
  runIndex !== -1 ? args[runIndex + 1] : new Date().getUTCHours() < 6 ? 'morning' : 'evening';

const categories = JSON.parse(readFileSync('src/content/categories.json', 'utf8')).filter(
  (c) => c.active !== false,
);

/** Today's date in India, where the routine's schedule is defined. */
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

const posts = readdirSync(BLOG_DIR)
  .filter((f) => /\.mdx?$/.test(f))
  .map((f) => {
    const raw = readFileSync(join(BLOG_DIR, f), 'utf8');
    const front = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const data = front ? (parseYaml(front[1]) ?? {}) : {};
    const pubDate = data.pubDate instanceof Date ? data.pubDate : new Date(String(data.pubDate));
    return { category: data.category, draft: data.draft === true, pubDate };
  })
  .filter((p) => !p.draft && !Number.isNaN(p.pubDate.getTime()));

const isoDay = (date) => date.toISOString().slice(0, 10);
const publishedToday = new Set(
  posts.filter((p) => isoDay(p.pubDate) === today).map((p) => p.category),
);
const since = Date.parse(today) - 14 * DAY;

const ranked = categories
  .map((category, order) => {
    const mine = posts.filter((p) => p.category === category.id);
    const latest = mine.reduce((max, p) => (!max || p.pubDate > max ? p.pubDate : max), null);
    return {
      id: category.id,
      name: category.name,
      description: category.description,
      order,
      latest: latest ? isoDay(latest) : null,
      recent: mine.filter((p) => p.pubDate.getTime() >= since).length,
      total: mine.length,
      blocked: publishedToday.has(category.id)
        ? 'already published today'
        : skip.has(category.id)
          ? 'skipped'
          : null,
    };
  })
  .sort(
    (a, b) =>
      (a.latest === null ? 0 : 1) - (b.latest === null ? 0 : 1) ||
      (a.latest ?? '').localeCompare(b.latest ?? '') ||
      a.recent - b.recent ||
      a.order - b.order,
  );

if (listAll) {
  console.log(`Rotation order on ${today} (IST), ${run} run; core: ${CORE.join(', ')}:`);
  for (const c of ranked) {
    const note = c.blocked ? ` (${c.blocked})` : '';
    console.log(
      `  ${c.id.padEnd(16)} last post ${c.latest ?? 'never'.padEnd(10)}  ${c.recent} in 14 days, ${c.total} total${note}`,
    );
  }
}

const anyCategory = args.includes('--any');
const core = ranked.filter((c) => CORE.includes(c.id));
const rest = ranked.filter((c) => !CORE.includes(c.id));
const pool = anyCategory ? ranked : run === 'morning' ? [...core, ...rest] : [...rest, ...core];

const next = pool.find((c) => !c.blocked);
const focus = anyCategory
  ? 'no focus (--any)'
  : run === 'morning'
    ? CORE.includes(next?.id)
      ? 'morning run: core category (web development, design or ai)'
      : 'morning run: every core category unavailable, fell back to the rotation'
    : CORE.includes(next?.id)
      ? 'evening run: every other category unavailable, fell back to a core category'
      : 'evening run: rotating the non-core categories';
if (!next) {
  console.error(
    'No category available: every active category is skipped or already published today.',
  );
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      category: next.id,
      name: next.name,
      description: next.description,
      lastPost: next.latest,
      run,
      focus,
      reason: next.latest
        ? `longest without a post (last on ${next.latest})`
        : 'has never had a post',
    },
    null,
    2,
  ),
);
