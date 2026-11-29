/**
 * The brand mark (a quill feather on a rounded square), defined once as SVG and reused by
 * the header logo, /favicon.svg, /apple-touch-icon.png and the generated social images.
 */
import { THEME } from '@/config/site';

const QUILL_GRADIENT = ['#8b7dff', '#d946ef', '#fb923c'] as const;

/**
 * @param id Unique gradient id — pass a different one per inline use on the same page.
 * @param background Draw the dark rounded-square tile behind the quill.
 */
export function brandMarkSvg({ id = 'quill', background = true } = {}): string {
  const [from, mid, to] = QUILL_GRADIENT;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true">`,
    `<defs><linearGradient id="${id}" x1="1" y1="0" x2="0" y2="1">`,
    `<stop offset="0" stop-color="${from}"/><stop offset="0.5" stop-color="${mid}"/><stop offset="1" stop-color="${to}"/>`,
    `</linearGradient></defs>`,
    background ? `<rect width="64" height="64" rx="16" fill="${THEME.browserColors.dark}"/>` : '',
    // Feather vane: a leaf shape sweeping from the nib (bottom-left) to the tip (top-right).
    `<path d="M19 47C17 33 29 16 51 11C50 31 38 44 21 47Z" fill="url(#${id})"/>`,
    // Shaft running through the vane and past it as the nib.
    `<path d="M14 52L45 18" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`,
    // Two splits cutting in from the vane's edge, like the gaps in a real feather.
    `<path d="M47.5 27.5l-6.5 3.2M41.5 37.5l-6 2.4" fill="none" stroke="${THEME.browserColors.dark}" stroke-width="2.4" stroke-linecap="round"/>`,
    `</svg>`,
  ].join('');
}

/** Same mark as a data URI, for contexts that need an image source (satori). */
export const brandMarkDataUri = () =>
  `data:image/svg+xml;base64,${Buffer.from(brandMarkSvg()).toString('base64')}`;
