import { useParams } from 'react-router-dom';
import { getConverterBySlug } from '@/lib/converters';
import { SUMMARIES } from '@/lib/seo/summaries.generated';
import { loadConversionPage } from '@/lib/seo/load';
import { useLoaded } from '@/hooks/use-loaded';
import { ConversionPageView } from '@/components/ConversionPageView';
import NotFound from './NotFound';

export default function ConverterPage() {
  const { slug } = useParams<{ slug: string }>();
  const route = slug ? getConverterBySlug(slug) : undefined;
  const page = useLoaded(route?.slug ?? '', () => loadConversionPage(route?.slug ?? ''));
  const summary = route ? SUMMARIES.pages[route.slug] : undefined;
  if (!route || !summary) return <NotFound />;
  // `key` resets the converter when navigating between conversion pages.
  return <ConversionPageView key={route.slug} route={route} summary={summary} page={page} />;
}
