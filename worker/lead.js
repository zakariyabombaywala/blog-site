/**
 * Lead validation shared by the Worker (`/api/lead`) and the dev stand-in in
 * src/integrations/newsletter.ts. No Cloudflare-only imports here so Node can load it.
 */
const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i;

/** Trim and cap a user-supplied value. */
const clean = (value, max) =>
  String(value ?? '')
    .trim()
    .slice(0, max);

/** Validates the /lp/hire form payload. Returns the lead or an error code. */
export function parseLead(data) {
  const lead = {
    name: clean(data.name, 100),
    email: clean(data.email, 254).toLowerCase(),
    link: clean(data.link, 500),
    needs: (Array.isArray(data.needs) ? data.needs : [])
      .map((n) => clean(n, 40))
      .filter(Boolean)
      .slice(0, 10),
    budget: clean(data.budget, 40),
    timeline: clean(data.timeline, 40),
    message: clean(data.message, 2000),
    utm_source: clean(data.utm_source, 100),
    utm_medium: clean(data.utm_medium, 100),
    utm_campaign: clean(data.utm_campaign, 200),
    gclid: clean(data.gclid, 200),
  };
  if (!lead.name) return { error: 'missing_name' };
  if (!EMAIL_RE.test(lead.email)) return { error: 'invalid_email' };
  if (lead.link && !/^https?:\/\/\S+\.\S+/i.test(lead.link)) return { error: 'invalid_link' };
  if (lead.needs.length === 0) return { error: 'missing_needs' };
  return { lead };
}

/** Plain-text body for the new-lead email. */
export function leadText(lead, country) {
  return [
    `New project request from the hire landing page:`,
    '',
    `  Name:     ${lead.name}`,
    `  Email:    ${lead.email}`,
    `  Link:     ${lead.link || '-'}`,
    `  Needs:    ${lead.needs.join(', ')}`,
    `  Budget:   ${lead.budget || 'Not sure yet'}`,
    `  Timeline: ${lead.timeline || 'Flexible'}`,
    `  Country:  ${country || 'unknown'}`,
    `  Source:   ${[lead.utm_source, lead.utm_medium, lead.utm_campaign].filter(Boolean).join(' / ') || 'direct'}${lead.gclid ? ' (Google Ads click)' : ''}`,
    '',
    'Message:',
    lead.message || '-',
    '',
    `Reply directly to ${lead.email} with the free project plan.`,
  ].join('\n');
}
