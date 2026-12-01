/**
 * Affiliate link handling, shared by the build integration (src/integrations/affiliate-links.ts)
 * and the post model (src/lib/posts.ts).
 *
 * After every build, rewriteAffiliateLinks() runs over the generated HTML. For Amazon links it:
 * - adds the Associates tracking tag to amazon.in URLs that don't carry one, so articles can
 *   link plain product URLs such as https://www.amazon.in/dp/B0XXXXXXXX;
 * - marks the link rel="sponsored nofollow noopener" (Google's rule for paid links) and opens
 *   it in a new tab.
 */

/** Amazon store and short-link hosts. */
export const AMAZON_HOST = /(^|\.)amazon\.(in|com|co\.uk)$|^amzn\.(to|in|eu)$/i;

/** True when Markdown or HTML contains at least one Amazon affiliate link. */
export const AFFILIATE_LINK_RE =
  /https?:\/\/(?:www\.)?(?:amazon\.(?:in|com|co\.uk)|amzn\.(?:to|in|eu))\//i;

const ANCHOR = /<a\b([^>]*?)\shref="([^"]+)"([^>]*)>/g;
const MANAGED_ATTRS = /\s(?:rel|target|data-affiliate)="[^"]*"/g;

/**
 * @param {string} html
 * @param {{ amazonTag?: string }} options
 * @returns {{ html: string, count: number }}
 */
export function rewriteAffiliateLinks(html, { amazonTag } = {}) {
  let count = 0;
  const out = html.replace(ANCHOR, (match, before, rawHref, after) => {
    let url;
    try {
      url = new URL(rawHref.replace(/&amp;/g, '&'));
    } catch {
      return match;
    }
    if (!AMAZON_HOST.test(url.hostname)) return match;

    if (amazonTag && /amazon\.in$/i.test(url.hostname) && !url.searchParams.has('tag')) {
      url.searchParams.set('tag', amazonTag);
    }
    count++;
    const attrs = `${before}${after}`.replace(MANAGED_ATTRS, '');
    const href = url.href.replace(/&/g, '&amp;');
    return `<a${attrs} href="${href}" rel="sponsored nofollow noopener" target="_blank" data-affiliate="amazon">`;
  });
  return { html: out, count };
}
