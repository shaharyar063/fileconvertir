import { CONVERSION_PAGES } from '../src/lib/seo/pages';
import { SOURCE_HUBS, TARGET_HUBS } from '../src/lib/seo/hubs';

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
