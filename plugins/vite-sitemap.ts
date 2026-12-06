import { Plugin } from 'vite';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { converterRoutes, formatPages } from '../src/lib/converters';
import { absoluteUrl } from '../src/lib/site-url';

export function sitemapPlugin(): Plugin {
  return {
    name: 'generate-sitemap',
    generateBundle() {
      const today = new Date().toISOString().split('T')[0];
      let dates: Record<string, { date: string }> = {};
      try {
        dates = JSON.parse(readFileSync(fileURLToPath(new URL('../src/lib/seo/lastmod.json', import.meta.url)), 'utf8'));
      } catch {
        /* falls back to today */
      }
      const modified = (key: string) => dates[key]?.date ?? today;
      const urls: string[] = [];

      urls.push(
        `  <url><loc>${absoluteUrl()}</loc><lastmod>${modified('')}</lastmod></url>`,
      );

      for (const route of converterRoutes) {
        urls.push(
          `  <url><loc>${absoluteUrl(route.slug)}</loc><lastmod>${modified(route.slug)}</lastmod></url>`,
        );
      }

      const sources = new Set(converterRoutes.map((r) => r.sourceFormat));
      for (const source of sources) {
        urls.push(
          `  <url><loc>${absoluteUrl(source)}</loc><lastmod>${modified(source)}</lastmod></url>`,
        );
      }

      for (const page of formatPages) {
        urls.push(
          `  <url><loc>${absoluteUrl(page.slug)}</loc><lastmod>${modified(page.slug)}</lastmod></url>`,
        );
      }

      urls.push(
        `  <url><loc>${absoluteUrl('privacy')}</loc><lastmod>${modified('privacy')}</lastmod></url>`,
      );

      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: sitemap,
      });
    },
  };
}
