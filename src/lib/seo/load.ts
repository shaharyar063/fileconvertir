import type { ConversionPage } from './pages/types';
import type { FormatSEO } from './types';

/**
 * On-demand loaders for the long guide text. Each is its own chunk, so the first
 * page a visitor opens does not download the text of the other ~200 pages.
 */
export async function loadConversionPage(slug: string): Promise<ConversionPage | undefined> {
  const { CONVERSION_PAGES } = await import('./pages');
  return CONVERSION_PAGES[slug];
}

export async function loadHub(kind: 'source' | 'target', format: string): Promise<FormatSEO | undefined> {
  const { SOURCE_HUBS, TARGET_HUBS } = await import('./hubs');
  return (kind === 'source' ? SOURCE_HUBS : TARGET_HUBS)[format];
}
