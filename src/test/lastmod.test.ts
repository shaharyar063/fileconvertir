import { describe, expect, it } from 'vitest';
import { contents } from '../../scripts/gen-summaries-entry';
import lastmod from '@/lib/seo/lastmod.json';

describe('sitemap lastmod data', () => {
  it('has a date for every page', () => {
    const data = lastmod as Record<string, { hash: string; date: string }>;
    expect(Object.keys(data).sort()).toEqual(Object.keys(contents).sort());
    for (const v of Object.values(data)) expect(v.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
