/**
 * The brand mark: the "Feather Q". A feather curls into the letter Q and a coral fountain-pen
 * nib forms its tail. Defined once as SVG and reused by the header logo, /favicon.svg, the PNG
 * and ICO icons, /site.webmanifest and the generated social images.
 *
 * Cut-outs (the feather splits, the gap around the nib, the nib's slit and breather hole) are
 * real holes, built with an outline and an even-odd clip, so the mark works on any background
 * and rasterizes the same in browsers, sharp and satori.
 */

/** Sage Notebook colours used by the mark. */
export const BRAND_COLORS = {
  ink: '#1e2b24',
  sage: '#a3b18a',
  green: '#2f6b4f',
  greenMid: '#4f8a68',
  deep: '#173d2c',
  cream: '#f6f8f4',
  nibTop: '#f29e85',
  nibBottom: '#c65c41',
} as const;

/**
 * - `full`: every detail, for the header logo and large icons.
 * - `simple`: thicker feather, two splits, no shaft line, larger nib; for 32–64 px.
 * - `tiny`: no splits and a solid nib; for 16 px.
 */
export type MarkDetail = 'full' | 'simple' | 'tiny';

const NIB = 'M0,-12 C8.5,-12 9.5,-3 8,2 L0,15 L-8,2 C-9.5,-3 -8.5,-12 0,-12Z';
const A0 = 62; // angle (deg) where the feather starts, near the nib
const A1 = 380; // angle where it ends in a point, leaving a gap for the nib
const R_IN = 27; // inner radius of the curl in the 128-unit box

const f = (n: number) => n.toFixed(2);
const polar = (deg: number, r: number): [number, number] => [
  64 + r * Math.cos((deg * Math.PI) / 180),
  64 + r * Math.sin((deg * Math.PI) / 180),
];
/** Feather width along its length (0 = base by the nib, 1 = tip). */
const width = (s: number) => 17 * Math.sin(Math.PI * Math.min(1, s * 1.08)) ** 0.8;

function featherPaths(detail: MarkDetail, nibScale: number) {
  const thick = detail === 'full' ? 1 : 1.12;
  const w = (s: number) => Math.max(width(s) * thick, s < 0.5 ? 1.2 : 0);
  const splits =
    detail === 'full' ? [0.22, 0.42, 0.62, 0.8] : detail === 'simple' ? [0.3, 0.62] : [];
  const notches = splits.map((s) => ({ a: A0 + (A1 - A0) * s, s }));
  const N = 160;
  const outer: [number, number][] = [];
  const inner: [number, number][] = [];
  for (let k = 0; k <= N; k++) {
    const s = k / N;
    const a = A0 + (A1 - A0) * s;
    const next = A0 + ((A1 - A0) * (k + 1)) / N;
    if (!notches.some((n) => a > n.a && a < n.a + 4.5)) outer.push(polar(a, R_IN + w(s)));
    for (const n of notches) {
      if (a <= n.a && n.a < next) {
        // A V-shaped split cut in from the outer edge, angled back towards the base.
        const nw = w(n.s);
        outer.push(polar(n.a, R_IN + nw));
        outer.push(polar(n.a - 9, R_IN + nw * 0.38));
        outer.push(polar(n.a + 4.5, R_IN + w((n.a + 4.5 - A0) / (A1 - A0))));
      }
    }
    inner.push(polar(a, R_IN - w(s) * 0.18 - (detail === 'full' ? 0 : 2)));
  }
  const vane = `M${[...outer, ...inner.reverse()].map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')}Z`;

  // Clip that removes a halo around the nib from the feather, in the mark's own coordinates.
  const rot = (-45 * Math.PI) / 180;
  const toUser = (x: number, y: number) => {
    const sx = x * nibScale;
    const sy = y * nibScale;
    return [
      92 + sx * Math.cos(rot) - sy * Math.sin(rot),
      92 + sx * Math.sin(rot) + sy * Math.cos(rot),
    ];
  };
  const grow = detail === 'full' ? 1.42 : 1.5;
  const H = (x: number, y: number): [number, number] => [x * grow, 1.5 + (y - 1.5) * grow];
  const bez = (p0: number[], p1: number[], p2: number[], p3: number[]) =>
    Array.from({ length: 13 }, (_, j) => {
      const t = j / 12;
      const m = 1 - t;
      return [0, 1].map(
        (i) => m ** 3 * p0[i] + 3 * m * m * t * p1[i] + 3 * m * t * t * p2[i] + t ** 3 * p3[i],
      );
    });
  const halo = [
    ...bez(H(0, -12), H(8.5, -12), H(9.5, -3), H(8, 2)),
    H(0, 15),
    ...bez(H(-8, 2), H(-9.5, -3), H(-8.5, -12), H(0, -12)),
  ]
    .map(([x, y]) => toUser(x, y))
    .map(([x, y]) => `${f(x)} ${f(y)}`)
    .join(' L');
  const clip = `M-10 -10 H138 V138 H-10Z M${halo}Z`;

  // Nib with its slit and breather hole as even-odd holes (the tiny version stays solid).
  const slit = detail === 'full' ? 0.75 : 1.2;
  const hole = detail === 'full' ? 2.3 : 3;
  const nib =
    detail === 'tiny'
      ? NIB
      : `${NIB} M${-slit},2.6 L${slit},2.6 L${slit},13 L${-slit},13Z M${hole},0 A${hole},${hole} 0 1 0 ${-hole},0 A${hole},${hole} 0 1 0 ${hole},0Z`;

  const [sx, sy] = polar(A0 - 4, R_IN + 1.5);
  const [ex, ey] = polar(A0 + (A1 - A0) * 0.9, R_IN + 1.5);
  const shaft = `M${f(sx)} ${f(sy)} A${R_IN + 1.5} ${R_IN + 1.5} 0 1 1 ${f(ex)} ${f(ey)}`;
  return { vane, clip, nib, shaft };
}

/** The mark's drawing inside a 0 0 128 128 box (no <svg> wrapper). */
function markBody(id: string, detail: MarkDetail, onDark: boolean) {
  const c = BRAND_COLORS;
  const nibScale = detail === 'tiny' ? 1.75 : detail === 'simple' ? 1.7 : 1.55;
  const { vane, clip, nib, shaft } = featherPaths(detail, nibScale);
  const [g0, g1, g2] = onDark ? [c.sage, c.greenMid, c.green] : [c.sage, c.green, c.deep];
  return [
    `<defs>`,
    `<linearGradient id="${id}-v" x1="20" y1="20" x2="108" y2="108" gradientUnits="userSpaceOnUse">`,
    `<stop offset="0" stop-color="${g0}"/><stop offset="0.55" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/></linearGradient>`,
    `<linearGradient id="${id}-n" x1="0" y1="-12" x2="0" y2="15" gradientUnits="userSpaceOnUse">`,
    `<stop offset="0" stop-color="${c.nibTop}"/><stop offset="1" stop-color="${c.nibBottom}"/></linearGradient>`,
    `<clipPath id="${id}-c"><path clip-rule="evenodd" d="${clip}"/></clipPath>`,
    `</defs>`,
    `<g clip-path="url(#${id}-c)"><path d="${vane}" fill="url(#${id}-v)"/>`,
    detail === 'full'
      ? `<path d="${shaft}" fill="none" stroke="${c.cream}" stroke-opacity="0.9" stroke-width="2" stroke-linecap="round"/>`
      : '',
    `</g>`,
    `<path transform="translate(92 92) rotate(-45) scale(${nibScale})" fill-rule="evenodd" d="${nib}" fill="url(#${id}-n)"/>`,
  ].join('');
}

interface MarkOptions {
  /** Unique id prefix for gradients/clips — pass a different one per inline use on a page. */
  id?: string;
  /** Draw the dark tile behind the mark (icons). Without it the mark is cropped tight. */
  background?: boolean;
  detail?: MarkDetail;
  /** Corner radius of the tile as a share of its size; 0 for a square (iOS rounds it itself). */
  radius?: number;
  /** Share of the tile the mark fills; lower it for maskable icons (safe zone). */
  scale?: number;
}

/** The brand mark as a standalone SVG string. */
export function brandMarkSvg({
  id = 'quill',
  background = true,
  detail = 'full',
  radius = 0.234,
  scale = 0.74,
}: MarkOptions = {}): string {
  if (!background) {
    // The drawing sits in 18..110 of the 128 box; crop to it with a little room.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="16 16 96 96" aria-hidden="true">${markBody(id, detail, false)}</svg>`;
  }
  const size = 128 * scale;
  const s = size / 92;
  const off = (128 - size) / 2;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" aria-hidden="true">`,
    `<rect width="128" height="128" rx="${f(128 * radius)}" fill="${BRAND_COLORS.ink}"/>`,
    `<g transform="translate(${f(off - 18 * s)} ${f(off - 18 * s + 1)}) scale(${s.toFixed(4)})">`,
    markBody(id, detail, true),
    `</g></svg>`,
  ].join('');
}

/** Same mark as a data URI, for contexts that need an image source (satori). */
export const brandMarkDataUri = () =>
  `data:image/svg+xml;base64,${Buffer.from(brandMarkSvg()).toString('base64')}`;

/** Rasterize the mark to a PNG buffer with sharp (used by the icon routes). */
export async function brandMarkPng(size: number, options: MarkOptions = {}): Promise<Buffer> {
  const { default: sharp } = await import('sharp');
  return sharp(Buffer.from(brandMarkSvg(options)), { density: Math.max(72, (size / 128) * 72 * 4) })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
}
