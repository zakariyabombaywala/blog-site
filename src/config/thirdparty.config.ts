/**
 * IDs and load-timing knobs for third-party scripts.
 *
 * GTM / PostHog project keys live in env vars (`PUBLIC_GTM_*`, `PUBLIC_POSTHOG_*` in
 * astro.config.mjs) so they can change per environment without editing the repo.
 * Stable product knobs live here.
 *
 * Loaded by `src/components/seo/Analytics.astro`.
 */

const thirdPartyConfig = {
  /**
   * Consent Mode v2: deny analytics/ads by default in these regions; grant elsewhere.
   * A CMP (e.g. AdSense) can update consent after load.
   */
  gtm: {
    consentDeniedRegions: [
      'AT',
      'BE',
      'BG',
      'HR',
      'CY',
      'CZ',
      'DK',
      'EE',
      'FI',
      'FR',
      'DE',
      'GR',
      'HU',
      'IS',
      'IE',
      'IT',
      'LV',
      'LI',
      'LT',
      'LU',
      'MT',
      'NL',
      'NO',
      'PL',
      'PT',
      'RO',
      'SK',
      'SI',
      'ES',
      'SE',
      'GB',
      'CH',
    ] as const,
    consentWaitForUpdateMs: 500,
  },

  /**
   * PostHog init options (key + api_host come from env). Session replay stays off;
   * enable later in PostHog / by flipping `disable_session_recording` if needed.
   */
  posthog: {
    options: {
      person_profiles: 'identified_only',
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: true,
      disable_session_recording: true,
    } as Record<string, unknown>,
  },
} as const;

export default thirdPartyConfig;
