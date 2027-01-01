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
   * PostHog init options (key + api_host come from env).
   * Loads for every visitor; in Europe it stores nothing on the device (Analytics.astro).
   * Session replay stays off: the privacy policy says visits are not recorded.
   */
  posthog: {
    options: {
      // Create a Person for every visitor (needed for profile views in Activity).
      person_profiles: 'always',
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: true,
      disable_session_recording: true,
    } as Record<string, unknown>,
  },
} as const;

export default thirdPartyConfig;
