import { conversionMap } from './conversion-map';
import { getFormatPageBySlug, getSourceFormatPage } from './converters';
import { sitePath } from './site-url';

/**
 * Data for the app shell (sidebar, bottom bar, browse sheet). Relative imports
 * only: the build-time prerender uses this file too.
 */
export interface ShellCategory {
  key: 'image' | 'document' | 'audio' | 'video' | 'font' | 'archive';
  label: string;
  /** Tailwind classes for the pastel icon tile. */
  tile: string;
  /** Conversions the tool supports in this category. */
  count: number;
  /** Source formats that have their own page, e.g. `png`. */
  formats: { slug: string; label: string }[];
  /** Output formats that have their own "convert to X" page. */
  targets: { slug: string; label: string }[];
}

const META: { key: ShellCategory['key']; label: string; tile: string }[] = [
  { key: 'image', label: 'Images', tile: 'bg-tile-blue' },
  { key: 'document', label: 'Documents', tile: 'bg-tile-coral' },
  { key: 'audio', label: 'Audio', tile: 'bg-tile-green' },
  { key: 'video', label: 'Video', tile: 'bg-tile-lavender' },
  { key: 'font', label: 'Fonts', tile: 'bg-tile-yellow' },
  { key: 'archive', label: 'Archives', tile: 'bg-tile-orange' },
];

export const SHELL_CATEGORIES: ShellCategory[] = META.map((m) => {
  const count = conversionMap
    .filter((e) => e.category === m.key)
    .reduce((sum, e) => sum + e.targets.length, 0);
  const formats = conversionMap
    .filter((e) => e.category === m.key && getSourceFormatPage(e.source))
    .map((e) => ({ slug: sitePath(e.source), label: e.source.toUpperCase() }));
  const targets = [...new Set(conversionMap.filter((e) => e.category === m.key).flatMap((e) => e.targets))]
    .filter((t) => getFormatPageBySlug(`to-${t}`))
    .map((t) => ({ slug: sitePath(`to-${t}`), label: t.toUpperCase() }));
  return { ...m, count, formats, targets };
});

export const TOTAL_CONVERSIONS = SHELL_CATEGORIES.reduce((s, c) => s + c.count, 0);
