#!/usr/bin/env node
/**
 * Reads and updates the ranked topic queue written by the weekly quillyst-keyword-queue skill.
 * The daily routine takes topics from it in quillyst-pick-topic but never writes the file:
 * a queued topic counts as published as soon as a post exists whose slug equals the topic id or
 * whose primaryKeyword equals the topic's primaryKeyword, so `topic:next` skips it. The weekly
 * run then records it with `topic:reconcile`.
 *
 *   pnpm topic:next --category web-development   # next queued topic for that category (JSON)
 *   pnpm topic:next --category ai --all          # every queued topic for it, in rank order
 *   pnpm topic:mark <id> --status used --slug <slug>
 *   pnpm topic:mark <id> --status dropped --reason "already covered by <slug>"
 *   pnpm topic:reconcile                         # mark published queued topics used (weekly run)
 *   pnpm topic:check                             # validate the queue; exits 1 on errors
 *
 * `topic:next` exits 0 and prints `null` when the category has nothing queued, so the routine
 * can fall back to its own research.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';

const QUEUE = 'automation/topic-queue.json';
const BLOG_DIR = 'src/content/blog';
const IN_SCOPE = new Set(['web-development', 'design', 'ai']);
const STATUSES = new Set(['queued', 'used', 'dropped']);
const WINNABILITY = new Set(['strong', 'possible']);
const INTENTS = new Set(['how-to', 'comparison', 'troubleshooting', 'explainer', 'guide']);

const [command, ...args] = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? undefined : args[i + 1];
};
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

function load() {
  if (!existsSync(QUEUE)) {
    console.error(`${QUEUE} not found. Run the quillyst-keyword-queue skill to create it.`);
    process.exit(1);
  }
  return JSON.parse(readFileSync(QUEUE, 'utf8'));
}

function save(queue) {
  writeFileSync(QUEUE, `${JSON.stringify(queue, null, 2)}\n`);
}

/** Slugs and primary keywords of every existing post, for cannibalisation checks. */
function existingPosts() {
  return readdirSync(BLOG_DIR)
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => {
      const raw = readFileSync(join(BLOG_DIR, f), 'utf8');
      const front = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      const data = front ? (parseYaml(front[1]) ?? {}) : {};
      const rawDate = data.pubDate instanceof Date ? data.pubDate.toISOString() : data.pubDate;
      const pubDate = rawDate ? String(rawDate).slice(0, 10) : null;
      return {
        slug: f.replace(/\.mdx?$/, ''),
        category: data.category,
        pubDate,
        keyword: String(data.primaryKeyword ?? '')
          .trim()
          .toLowerCase(),
      };
    });
}

/** The existing post that publishes this topic, if any (same slug as the id, or same keyword). */
function publishedAs(topic, posts) {
  const kw = String(topic.primaryKeyword ?? '')
    .trim()
    .toLowerCase();
  return posts.find((p) => p.slug === topic.id || (p.keyword && p.keyword === kw));
}

function check(queue) {
  const errors = [];
  const warnings = [];
  const posts = existingPosts();
  const postPaths = new Set(posts.map((p) => `/${p.category}/${p.slug}`));
  const clusterIds = new Set((queue.clusters ?? []).map((c) => c.id));
  const ids = new Set();
  const ranks = new Set();
  const keywords = new Map();

  if (!Array.isArray(queue.topics)) errors.push('topics must be an array');
  for (const t of queue.topics ?? []) {
    const where = `topic "${t.id ?? '?'}"`;
    if (!t.id || !/^[a-z0-9-]+$/.test(t.id)) errors.push(`${where}: id must be kebab-case`);
    if (ids.has(t.id)) errors.push(`${where}: duplicate id`);
    ids.add(t.id);
    if (!STATUSES.has(t.status)) errors.push(`${where}: status must be queued, used or dropped`);
    if (!IN_SCOPE.has(t.category))
      errors.push(`${where}: category "${t.category}" is out of scope`);
    if (!clusterIds.has(t.cluster)) errors.push(`${where}: unknown cluster "${t.cluster}"`);
    if (!t.primaryKeyword) errors.push(`${where}: primaryKeyword is required`);
    if (!INTENTS.has(t.intent)) errors.push(`${where}: intent must be one of ${[...INTENTS]}`);
    if (t.status === 'queued') {
      if (!Number.isInteger(t.rank) || t.rank < 1) errors.push(`${where}: rank must be 1 or more`);
      if (ranks.has(t.rank)) errors.push(`${where}: rank ${t.rank} is used twice`);
      ranks.add(t.rank);
      if (!WINNABILITY.has(t.winnability)) {
        errors.push(`${where}: queued topics need winnability strong or possible`);
      }
      const kw = t.primaryKeyword?.trim().toLowerCase();
      if (keywords.has(kw))
        errors.push(`${where}: shares its primaryKeyword with ${keywords.get(kw)}`);
      keywords.set(kw, t.id);
      const published = publishedAs(t, posts);
      if (published) {
        warnings.push(
          `${where}: already published as ${published.slug}; topic:next skips it and topic:reconcile marks it used`,
        );
      }
      for (const link of t.internalLinks ?? []) {
        if (!postPaths.has(link) && !IN_SCOPE.has(link.replace(/^\//, ''))) {
          warnings.push(`${where}: internal link ${link} is not an existing post`);
        }
      }
      if (!t.isPillar && !t.pillarUrl) warnings.push(`${where}: no pillarUrl to link back to`);
    }
    if (t.status === 'used' && !t.usedSlug) warnings.push(`${where}: used but no usedSlug`);
  }

  const queued = (queue.topics ?? []).filter((t) => t.status === 'queued');
  for (const category of IN_SCOPE) {
    const n = queued.filter((t) => t.category === category).length;
    if (n < 3)
      warnings.push(`only ${n} queued topic(s) in ${category}; refill on the next weekly run`);
  }
  return { errors, warnings, queued };
}

function queuedFor(queue, category) {
  const posts = existingPosts();
  return queue.topics
    .filter((t) => t.status === 'queued' && t.category === category && !publishedAs(t, posts))
    .sort((a, b) => (b.isPillar === true) - (a.isPillar === true) || a.rank - b.rank);
}

switch (command) {
  case 'next': {
    const category = flag('category');
    if (!category) {
      console.error('Usage: pnpm topic:next --category <web-development|design|ai> [--all]');
      process.exit(1);
    }
    const list = queuedFor(load(), category);
    console.log(JSON.stringify(args.includes('--all') ? list : (list[0] ?? null), null, 2));
    break;
  }
  case 'mark': {
    const id = args[0];
    const status = flag('status');
    if (!id || !STATUSES.has(status)) {
      console.error(
        'Usage: pnpm topic:mark <id> --status <used|dropped|queued> [--slug s] [--reason r]',
      );
      process.exit(1);
    }
    const queue = load();
    const topic = queue.topics.find((t) => t.id === id);
    if (!topic) {
      console.error(`No topic with id "${id}" in ${QUEUE}`);
      process.exit(1);
    }
    topic.status = status;
    if (status === 'used') {
      topic.usedAt = today;
      topic.usedSlug = flag('slug') ?? topic.usedSlug ?? null;
    }
    if (status === 'dropped') topic.dropReason = flag('reason') ?? topic.dropReason ?? 'not given';
    save(queue);
    console.log(`Marked ${id} as ${status}.`);
    break;
  }
  case 'reconcile': {
    const queue = load();
    const posts = existingPosts();
    let marked = 0;
    for (const t of queue.topics) {
      const published = t.status === 'queued' && publishedAs(t, posts);
      if (!published) continue;
      t.status = 'used';
      t.usedSlug = published.slug;
      t.usedAt = published.pubDate ?? today;
      marked += 1;
      console.log(`Marked ${t.id} used (published as ${published.slug}).`);
    }
    if (marked) save(queue);
    console.log(`${marked} topic(s) reconciled.`);
    break;
  }
  case 'check': {
    const queue = load();
    const { errors, warnings, queued } = check(queue);
    for (const w of warnings) console.log(`WARN  ${w}`);
    for (const e of errors) console.log(`ERROR ${e}`);
    const byCategory = [...IN_SCOPE]
      .map((c) => `${c} ${queued.filter((t) => t.category === c).length}`)
      .join(', ');
    console.log(`${queued.length} queued (${byCategory}); generated ${queue.generatedAt}.`);
    process.exit(errors.length ? 1 : 0);
  }
  default:
    console.error('Usage: pnpm topic:<next|mark|reconcile|check> (see scripts/topic-queue.mjs)');
    process.exit(1);
}
