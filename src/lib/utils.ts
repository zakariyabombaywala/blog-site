import { SITE } from '@/config/site';

/** Join class names, dropping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

const dateFormatter = new Intl.DateTimeFormat(SITE.locale, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

export function formatDate(date: Date): string {
  return dateFormatter.format(date);
}

/** URL-safe slug from any label, e.g. "Design Systems" -> "design-systems". */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const WORDS_PER_MINUTE = 225;

/** Estimated reading time in whole minutes (min 1) for a raw Markdown/MDX body. */
export function getReadingTime(markdown: string): number {
  const text = markdown
    .replace(/^import .*$/gm, '') // MDX imports
    .replace(/<[^>]+>/g, ' ') // HTML / component tags
    .replace(/[#>*_`~\-[\]()!|]/g, ' '); // Markdown syntax
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/** True when `href` should be marked as the current nav item for `pathname`. */
export function isActivePath(href: string, pathname: string): boolean {
  const clean = (p: string) => p.replace(/\/+$/, '') || '/';
  const current = clean(pathname);
  const target = clean(href);
  return target === '/' ? current === '/' : current === target || current.startsWith(`${target}/`);
}
