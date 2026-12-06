import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle } from 'lucide-react';
import type { ConverterRoute } from '@/lib/converters';
import type { FormatSEO } from '@/lib/seo/types';
import type { PageSummary } from '@/lib/seo/summaries.generated';
import { formatLabel } from '@/lib/format-label';
import { sitePath } from '@/lib/site-url';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { useDocumentHead } from '@/hooks/use-document-head';
import { buildFAQSchema, buildBreadcrumbSchema, absoluteUrl } from '@/lib/seo-jsonld';

const H2 = "flex items-center gap-4 text-xl font-black tracking-tight text-foreground after:h-px after:flex-1 after:bg-border after:content-[''] md:text-2xl";
const PROSE = 'text-[15px] leading-7 text-foreground/80';

/**
 * Format page (`/png/`, `/to-pdf/`): explains the format itself and links to
 * its conversions. Above the tool: the H1 and a short description only.
 */
export function FormatPageView({
  seo,
  path,
  format,
  convertingHeading,
  linksHeading,
  routes,
  tool,
}: {
  /** Summary fields render at once; the rest follows when the guide text has loaded. */
  seo: PageSummary & Partial<FormatSEO>;
  /** URL slug of this page, e.g. `png` or `to-pdf`. */
  path: string;
  /** The format this page is about. */
  format: string;
  convertingHeading: string;
  linksHeading: string;
  routes: ConverterRoute[];
  tool: ReactNode;
}) {
  const label = formatLabel(format);
  const jsonLd = useMemo(
    () => seo.faqs && [
      buildFAQSchema(seo.faqs),
      buildBreadcrumbSchema([
        { name: 'Home', url: absoluteUrl() },
        { name: seo.heading, url: absoluteUrl(path) },
      ]),
    ],
    [seo, path],
  );
  useDocumentHead({
    title: seo.title,
    description: seo.metaDescription,
    canonical: absoluteUrl(path),
    jsonLd,
  });

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 md:py-12 lg:px-8">
      <header>
        <h1 className="text-[2rem] font-black leading-[1.05] tracking-[-0.03em] text-foreground md:text-5xl">{seo.heading}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{seo.description}</p>
      </header>

      <div className="mt-6">{tool}</div>

      {!seo.details && <div className="min-h-screen" aria-hidden="true" />}

      {seo.details && (
      <section className="mt-14" aria-labelledby="about-format">
        <h2 id="about-format" className={H2}>What is {label}?</h2>
        <p className={`mt-4 ${PROSE}`}>{seo.details}</p>
      </section>
      )}

      {seo.longDescription && (
        <section className="mt-12" aria-labelledby="converting">
          <h2 id="converting" className={H2}>{convertingHeading}</h2>
          <p className={`mt-4 ${PROSE}`}>{seo.longDescription}</p>
        </section>
      )}

      {routes.length > 0 && (
        <section className="mt-12" aria-labelledby="conversions">
          <h2 id="conversions" className={H2}>{linksHeading}</h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {routes.map((r) => (
              <Link
                key={r.slug}
                to={sitePath(r.slug)}
                className="flex items-center justify-between rounded-[10px] border border-border bg-card px-3 py-3 text-sm font-bold text-foreground shadow-sm transition-colors hover:border-transparent hover:bg-brand hover:text-brand-foreground"
              >
                <span>{formatLabel(r.sourceFormat)} to {formatLabel(r.targetFormat)}</span>
                <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {seo.useCases && (
      <section className="mt-12" aria-labelledby="uses">
        <h2 id="uses" className={H2}>Common Uses</h2>
        <ul className="mt-4 space-y-3">
          {seo.useCases.map((uc) => (
            <li key={uc} className="flex items-start gap-3 text-sm text-muted-foreground">
              <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              <span>{uc}</span>
            </li>
          ))}
        </ul>
      </section>

      )}

      {seo.faqs && (
      <section className="mt-12" aria-labelledby="faq">
        <h2 id="faq" className={H2}>Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="mt-4">
          {seo.faqs.map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`}>
              <AccordionTrigger className="text-left text-sm font-bold text-foreground hover:no-underline">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
      )}
    </article>
  );
}
