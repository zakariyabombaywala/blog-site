/**
 * Article feedback validation shared by the Worker (`/api/feedback`) and the dev stand-in in
 * src/integrations/newsletter.ts. No Cloudflare-only imports here so Node can load it.
 */
const ID_RE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const PAGE_RE = /^\/[a-z0-9-]+\/[a-z0-9-]+$/;
export const MESSAGE_MAX = 1000;

/** Validates a vote, with or without a message. Returns the feedback or an error code. */
export function parseFeedback(data) {
  const feedback = {
    id: String(data.id ?? ''),
    page: String(data.page ?? ''),
    vote: String(data.vote ?? ''),
    message: String(data.message ?? '')
      .trim()
      .slice(0, MESSAGE_MAX),
  };
  if (!ID_RE.test(feedback.id)) return { error: 'invalid_id' };
  if (feedback.page.length > 200 || !PAGE_RE.test(feedback.page)) return { error: 'invalid_page' };
  if (feedback.vote !== 'yes' && feedback.vote !== 'no') return { error: 'invalid_vote' };
  return { feedback };
}

/** Plain-text body for the owner notification email. */
export function feedbackText(feedback) {
  return [
    'A reader left feedback on an article:',
    '',
    `  Article: https://quillyst.com${feedback.page}`,
    `  Helpful: ${feedback.vote === 'yes' ? 'Yes' : 'No'}`,
    '',
    'Message:',
    feedback.message,
    '',
    'Feedback is anonymous, so there is no address to reply to.',
  ].join('\n');
}
