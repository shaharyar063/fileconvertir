import { CONVERSION_PAGES } from '../src/lib/seo/pages';
import { SOURCE_HUBS, TARGET_HUBS } from '../src/lib/seo/hubs';
import { HOMEPAGE_SEO } from '../src/lib/seo/homepage';
import { PRIVACY_PAGE, PRIVACY_UPDATED } from '../src/lib/seo/privacy';

const pick = (o: { title: string; metaDescription: string; heading: string; description: string }) => ({
  title: o.title,
  metaDescription: o.metaDescription,
  heading: o.heading,
  description: o.description,
});
const map = (rec: Record<string, Parameters<typeof pick>[0]>) => Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, pick(v)]));

export const summaries = {
  pages: map(CONVERSION_PAGES),
  sources: map(SOURCE_HUBS),
  targets: map(TARGET_HUBS),
};

/** Content of every URL, keyed by its path ('' = home), for the sitemap's lastmod dates. */
export const contents: Record<string, unknown> = {
  '': HOMEPAGE_SEO,
  privacy: [PRIVACY_PAGE, PRIVACY_UPDATED],
  ...CONVERSION_PAGES,
  ...SOURCE_HUBS,
  ...Object.fromEntries(Object.entries(TARGET_HUBS).map(([k, v]) => [`to-${k}`, v])),
};
