/**
 * Category glyphs from Figma ("Components — Categories" › Category icons), keyed by category
 * id from src/content/categories.json. Drawn as masks in the current text colour, so one file
 * serves light tiles (brand green) and the dark featured card (sage). A new category without
 * an entry falls back to the code glyph.
 */
import code from '@/assets/figma/categories/icon-code.svg?url';
import design from '@/assets/figma/categories/icon-design.svg?url';
import tech from '@/assets/figma/categories/icon-tech.svg?url';
import ai from '@/assets/figma/categories/icon-ai.svg?url';
import business from '@/assets/figma/categories/icon-business.svg?url';
import finance from '@/assets/figma/categories/icon-finance.svg?url';
import health from '@/assets/figma/categories/icon-health.svg?url';
import lifestyle from '@/assets/figma/categories/icon-lifestyle.svg?url';
import productivity from '@/assets/figma/categories/icon-productivity.svg?url';

const ICONS: Record<string, string> = {
  'web-development': code,
  design,
  technology: tech,
  ai,
  business,
  finance,
  health,
  lifestyle,
  productivity,
};

export const categoryIcon = (id: string): string => ICONS[id] ?? code;
