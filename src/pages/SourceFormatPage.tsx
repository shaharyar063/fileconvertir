import { useParams } from 'react-router-dom';
import { getSourceFormatPage, converterRoutes } from '@/lib/converters';
import { SUMMARIES } from '@/lib/seo/summaries.generated';
import { loadHub } from '@/lib/seo/load';
import { useLoaded } from '@/hooks/use-loaded';
import { formatLabel } from '@/lib/format-label';
import { HeroConverter } from '@/components/HeroConverter';
import { FormatPageView } from '@/components/FormatPageView';
import NotFound from './NotFound';

/** `/png/` — about a format, with the tool preset to convert from it. */
export default function SourceFormatPage() {
  const { slug } = useParams<{ slug: string }>();
  const page = slug ? getSourceFormatPage(slug) : undefined;
  const full = useLoaded(page?.sourceFormat ?? '', () => loadHub('source', page?.sourceFormat ?? ''));
  if (!page) return <NotFound />;
  const label = formatLabel(page.sourceFormat);

  return (
    <FormatPageView
      key={page.sourceFormat}
      seo={full ?? SUMMARIES.sources[page.sourceFormat]}
      path={page.sourceFormat}
      format={page.sourceFormat}
      convertingHeading={`Converting ${label} Files`}
      linksHeading={`${label} Conversions`}
      routes={converterRoutes.filter((r) => r.sourceFormat === page.sourceFormat)}
      tool={<HeroConverter initialSource={page.sourceFormat} lockSource />}
    />
  );
}
