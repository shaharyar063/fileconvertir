import { describe, expect, it } from 'vitest';
import { summaries } from '../../scripts/gen-summaries-entry';
import { SUMMARIES } from '@/lib/seo/summaries.generated';

describe('generated page summaries', () => {
  it('match the page content (run `pnpm gen:summaries` after editing a page)', () => {
    expect(SUMMARIES).toEqual(summaries);
  });
});
