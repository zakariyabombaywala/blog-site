/**
 * IDs and load-timing knobs for third-party scripts.
 *
 * GTM lives in env vars (`PUBLIC_GTM_ID`, `PUBLIC_GTM_HOST` in astro.config.mjs) so the
 * container can change per environment without editing the repo. Stable product knobs
 * for other vendors can live here when you add them.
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
} as const;

export default thirdPartyConfig;
