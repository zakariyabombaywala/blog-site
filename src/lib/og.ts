/**
 * Open Graph image renderer (1200×630 PNG), used by the /og/* endpoints at build time.
 * satori lays out a JSX-like element tree into SVG; sharp rasterizes it to PNG.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { OG_IMAGE_SIZE, SITE } from '@/config/site';

// ---------------------------------------------------------------------------
// Fonts — satori needs raw TTF/OTF/WOFF data (not WOFF2 or variable fonts).
// ---------------------------------------------------------------------------
const fontFile = (pkg: string, file: string) =>
  readFile(resolve(process.cwd(), 'node_modules', pkg, 'files', file));

let fontsPromise: Promise<Parameters<typeof satori>[1]['fonts']> | undefined;

function loadFonts() {
  fontsPromise ??= Promise.all([
    fontFile('@fontsource/inter', 'inter-latin-400-normal.woff'),
    fontFile('@fontsource/inter', 'inter-latin-700-normal.woff'),
    fontFile('@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff'),
  ]).then(([regular, bold, serif]) => [
    { name: 'Inter', data: regular, weight: 400, style: 'normal' },
    { name: 'Inter', data: bold, weight: 700, style: 'normal' },
    { name: 'Instrument Serif', data: serif, weight: 400, style: 'italic' },
  ]);
  return fontsPromise;
}

// ---------------------------------------------------------------------------
// Tiny element helper so templates read like markup without pulling in React.
// ---------------------------------------------------------------------------
type Style = Record<string, string | number>;
interface Node {
  type: string;
  props: { style?: Style; children?: Child | Child[] };
}
type Child = Node | string;

const h = (type: string, style: Style, children?: Child | Child[]): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children },
});

const COLORS = {
  bg: '#12131a',
  fg: '#f1f2f6',
  muted: '#a3a7b7',
  line: 'rgba(255,255,255,0.12)',
} as const;

const PADDING_X = 72;
/** Explicit inner width so satori wraps long titles instead of overflowing. */
const CONTENT_WIDTH = OG_IMAGE_SIZE.width - PADDING_X * 2;

const accent = (hue: number, lightness = 70) => `hsl(${hue}, 85%, ${lightness}%)`;

// ---------------------------------------------------------------------------
// Shared frame: background glow, logo row and footer.
// ---------------------------------------------------------------------------
function frame(hue: number, body: Child[], footer: Child[]): Node {
  return h(
    'div',
    {
      width: OG_IMAGE_SIZE.width,
      height: OG_IMAGE_SIZE.height,
      // satori defaults to content-box; without this the padding pushes the footer off-canvas.
      boxSizing: 'border-box',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: `64px ${PADDING_X}px`,
      backgroundColor: COLORS.bg,
      backgroundImage: [
        `radial-gradient(circle at 92% 0%, ${accent(hue, 55)} 0%, transparent 45%)`,
        `radial-gradient(circle at 0% 100%, ${accent((hue + 60) % 360, 50)} 0%, transparent 40%)`,
      ].join(', '),
      color: COLORS.fg,
      fontFamily: 'Inter',
    },
    [
      // Logo
      h('div', { width: CONTENT_WIDTH, alignItems: 'center', gap: 16 }, [
        h(
          'div',
          {
            width: 52,
            height: 52,
            borderRadius: 14,
            backgroundColor: COLORS.fg,
            color: COLORS.bg,
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Instrument Serif',
            fontStyle: 'italic',
            fontSize: 34,
          },
          'i',
        ),
        h('div', { fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 40 }, SITE.name),
      ]),
      h('div', { width: CONTENT_WIDTH, flexDirection: 'column', gap: 20 }, body),
      h(
        'div',
        {
          width: CONTENT_WIDTH,
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 32,
          paddingTop: 28,
          borderTopWidth: 1,
          borderTopStyle: 'solid',
          borderTopColor: COLORS.line,
          fontSize: 24,
          color: COLORS.muted,
        },
        footer,
      ),
    ],
  );
}

async function toPng(tree: Node): Promise<Uint8Array<ArrayBuffer>> {
  const svg = await satori(tree as Parameters<typeof satori>[0], {
    ...OG_IMAGE_SIZE,
    fonts: await loadFonts(),
  });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  return new Uint8Array(png);
}

const siteHost = (site: URL | undefined) => site?.host ?? '';

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------
export interface PostOgData {
  title: string;
  tags: string[];
  authorName: string;
  date: string;
  readingTime: number;
  hue: number;
}

export function renderPostOgImage(post: PostOgData, site?: URL): Promise<Uint8Array<ArrayBuffer>> {
  const titleSize = post.title.length > 60 ? 60 : 72;

  return toPng(
    frame(
      post.hue,
      [
        h(
          'div',
          {
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 3,
            textTransform: 'uppercase',
            color: accent(post.hue, 75),
          },
          post.tags.join('  ·  '),
        ),
        h(
          'div',
          { fontSize: titleSize, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1.5 },
          post.title,
        ),
      ],
      [
        h('div', { gap: 14 }, [
          h('div', { color: COLORS.fg, fontWeight: 700 }, post.authorName),
          // Each text run is its own element: satori ignores `gap` between bare strings.
          h('div', {}, '·'),
          h('div', {}, post.date),
          h('div', {}, '·'),
          h('div', {}, `${post.readingTime} min read`),
        ]),
        h('div', {}, siteHost(site)),
      ],
    ),
  );
}

export function renderDefaultOgImage(site?: URL): Promise<Uint8Array<ArrayBuffer>> {
  return toPng(
    frame(
      275,
      [
        h(
          'div',
          { flexWrap: 'wrap', fontSize: 80, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 },
          [
            'Notes on code, design ',
            h(
              'span',
              {
                fontFamily: 'Instrument Serif',
                fontStyle: 'italic',
                fontWeight: 400,
                color: accent(275, 75),
              },
              '& the craft',
            ),
            ' of building.',
          ],
        ),
      ],
      [h('div', {}, SITE.description), h('div', {}, siteHost(site))],
    ),
  );
}
