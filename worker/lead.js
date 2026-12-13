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

/** Plain-text body for the owner notification email. */
export function leadText(lead, country) {
  const source =
    [lead.utm_source, lead.utm_medium, lead.utm_campaign].filter(Boolean).join(' / ') || 'direct';
  return [
    `New project request:`,
    '',
    `  Name:     ${lead.name}`,
    `  Email:    ${lead.email}`,
    `  Link:     ${lead.link || '-'}`,
    `  Needs:    ${lead.needs.join(', ')}`,
    `  Budget:   ${lead.budget || 'Not sure yet'}`,
    `  Timeline: ${lead.timeline || 'Flexible'}`,
    `  Country:  ${country || 'unknown'}`,
    `  Source:   ${source}${lead.gclid ? ' (Google Ads click)' : ''}`,
    '',
    'Message:',
    lead.message || '-',
    '',
    `Reply directly to this email to reach ${lead.email}.`,
  ].join('\n');
}

/** Plain-text acknowledgment sent to the person who submitted the form. */
export function leadAckText(lead) {
  const firstName = lead.name.split(/\s+/)[0] || 'there';
  return [
    `Hi ${firstName},`,
    '',
    `Thank you for reaching out via Quillyst. I’ve received your details and will get back to you shortly at this email address.`,
    '',
    `In the meantime, feel free to prepare a short brief with your project goals, preferred timeline, and any design references or example sites you like. That helps us move faster once we connect.`,
    '',
    `If it’s easier, you can also reply to this email with more context.`,
    '',
    `Best regards,`,
    `Muhammad Zakariya`,
    `Front-End Tech Lead`,
    `https://quillyst.com/hire`,
  ].join('\n');
}
