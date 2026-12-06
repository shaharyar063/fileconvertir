import { Link } from 'react-router-dom';
import { HeroConverter } from '@/components/HeroConverter';
import { converterRoutes } from '@/lib/converters';
import { getHomepageSEO } from '@/lib/seo-content';
import { ArrowUpRight } from 'lucide-react';
import { CategoryIcon } from '@/components/CategoryIcon';
import { SHELL_CATEGORIES } from '@/lib/shell-data';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { useDocumentHead } from '@/hooks/use-document-head';
import { buildFAQSchema, buildHowToSchema, buildWebAppSchema, buildWebSiteSchema } from '@/lib/seo-jsonld';
import { absoluteUrl, sitePath } from '@/lib/site-url';
import { useMemo, ReactNode } from 'react';
import { HowItWorksFigure, CategoryBarsFigure, PrivacyPathFigure } from '@/components/HomeGraphics';

const homeSeo = getHomepageSEO();
const { howItWorks, comparison, limits } = homeSeo.content;

const POPULAR = [
  'png-to-jpg', 'jpg-to-png', 'webp-to-jpg', 'jpg-to-pdf', 'docx-to-pdf', 'pdf-to-txt', 'mp4-to-mp3', 'mov-to-mp4',
  'wav-to-mp3', 'heic-to-jpg', 'svg-to-png', 'gif-to-mp4', 'md-to-html', 'ttf-to-woff', 'webm-to-mp4', 'zip-to-tar',
];
const popular = POPULAR.map((slug) => converterRoutes.find((r) => r.slug === slug)).filter((r): r is NonNullable<typeof r> => Boolean(r)).slice(0, 12);
const categoryKeyOf = (c: string) => c.toLowerCase() as (typeof SHELL_CATEGORIES)[number]['key'];

/** Page section with an optional ruled title. */
function Band({ children, id, label }: { children: ReactNode; id?: string; label?: string }) {
  return (
    <section id={id} aria-label={label} className="scroll-mt-20 text-foreground">
      <div className="mx-auto max-w-4xl px-4 py-10 md:py-12 lg:px-8">{children}</div>
    </section>
  );
}

const H2 = ({ children }: { children: ReactNode }) => (
  <div className="flex items-center gap-4">
    <h2 className="text-xl font-black tracking-tight text-foreground md:text-2xl">{children}</h2>
    <span className="h-px flex-1 bg-border" aria-hidden="true" />
  </div>
);

export default function Index() {
  const jsonLd = useMemo(
    () => [
      buildWebSiteSchema(),
      buildWebAppSchema(),
      buildHowToSchema('How to convert a file online', howItWorks),
      buildFAQSchema(homeSeo.faqs),
    ],
    [],
  );
  useDocumentHead({
    title: homeSeo.title,
    description: homeSeo.metaDescription,
    canonical: absoluteUrl(),
    jsonLd,
  });

  return (
    <>
      <Band>
        <header>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-bold text-foreground shadow-sm">
            <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
            Private by design · No upload
          </p>
          <h1 className="mt-5 text-[2.5rem] font-black leading-[1.02] tracking-[-0.035em] text-foreground md:text-6xl">
            Free Online <span className="rounded-lg bg-brand px-2 text-brand-foreground [box-decoration-break:clone]">File Converter</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg font-semibold leading-snug text-foreground md:text-xl">
            Convert files in your browser. Nothing is uploaded.
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{homeSeo.description}</p>
        </header>
        <div className="mt-8">
          <HeroConverter />
        </div>
      </Band>

      <Band id="popular" label="Most used conversions">
        <H2>Most used</H2>
        <ol className="mt-6 grid gap-x-8 gap-y-1 sm:grid-cols-2">
          {popular.map((r, i) => (
            <li key={r.slug}>
              <Link
                to={sitePath(r.slug)}
                className="group flex items-center gap-3 rounded-[10px] px-2 py-2.5 transition-colors hover:bg-card"
              >
                <span className="w-6 text-xs font-black tabular-nums text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
                <CategoryIcon category={categoryKeyOf(r.category)} className="h-9 w-9" />
                <span className="flex-1 text-sm font-bold text-foreground">{r.label.replace('→', 'to')}</span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </Band>

      <Band label="How it works">
        <H2>How to convert a file online</H2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {howItWorks.map((step, i) => (
            <li key={step.name} className="rounded-[14px] border border-border bg-card p-5 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-brand text-sm font-black text-brand-foreground">
                {i + 1}
              </span>
              <h3 className="mt-3 text-sm font-bold text-foreground">{step.name}</h3>
              <p className="mt-2 text-xs leading-relaxed text-foreground/80">{step.text}</p>
            </li>
          ))}
        </ol>
        <HowItWorksFigure />
      </Band>

      <Band id="categories" label="Supported formats">
        <H2>What you can convert</H2>
        <p className="mt-3 text-sm text-foreground/80">
          Images, documents, audio, video, fonts and archives. Open a format to see every output it supports.
        </p>
        <CategoryBarsFigure />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {SHELL_CATEGORIES.map((cat) => {
            const routes = converterRoutes.filter((r) => r.category.toLowerCase() === cat.key);
            return (
              <div key={cat.key} className="rounded-[14px] border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <CategoryIcon category={cat.key} className="h-10 w-10" />
                  <div>
                    <h3 className="text-sm font-black text-foreground">{cat.label}</h3>
                    <p className="text-xs text-muted-foreground">{cat.count} conversions · {routes.length} pages</p>
                  </div>
                </div>
                <p className="mt-4 text-[11px] font-black uppercase tracking-wider text-muted-foreground">Convert from</p>
                <p className="mt-2 flex flex-wrap gap-1.5">
                  {cat.formats.map((f) => (
                    <Link
                      key={f.slug}
                      to={f.slug}
                      className="rounded-md border border-border bg-background px-2 py-1 text-[11px] font-black text-foreground transition-colors hover:bg-brand hover:text-brand-foreground"
                    >
                      {f.label}
                    </Link>
                  ))}
                </p>
                {cat.targets.length > 0 && (
                  <>
                    <p className="mt-4 text-[11px] font-black uppercase tracking-wider text-muted-foreground">Convert to</p>
                    <p className="mt-2 flex flex-wrap gap-1.5">
                      {cat.targets.map((f) => (
                        <Link
                          key={f.slug}
                          to={f.slug}
                          className="rounded-md border border-border bg-background px-2 py-1 text-[11px] font-black text-foreground transition-colors hover:bg-brand hover:text-brand-foreground"
                        >
                          {f.label}
                        </Link>
                      ))}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </Band>

      <Band label="Private conversion in your browser">
        <H2>Why convert in your browser</H2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/80">
          A typical converter site has to receive your file before it can touch it. Here your browser does the job with
          JavaScript and WebAssembly, so a private document or a family video never has to leave your device.
        </p>
        <PrivacyPathFigure />
        <div className="mt-6 overflow-hidden rounded-[14px] border border-border bg-card">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-secondary">
              <tr>
                <th scope="col" className="p-3"><span className="sr-only">Feature</span></th>
                <th scope="col" className="p-3 font-bold">{comparison.columns[0]}</th>
                <th scope="col" className="p-3 font-bold">{comparison.columns[1]}</th>
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map((r) => (
                <tr key={r.label} className="border-b border-border last:border-0">
                  <th scope="row" className="p-3 font-medium">{r.label}</th>
                  <td className="p-3">{r.a}</td>
                  <td className="p-3 text-foreground/70">{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="mt-8 text-sm font-bold text-foreground">Limits to know about</h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-foreground/80">
          {limits.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </Band>

      <Band label="Frequently asked questions">
        <H2>Frequently asked questions</H2>
        <Accordion type="single" collapsible className="mt-6">
          {homeSeo.faqs.map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`} className="border-border">
              <AccordionTrigger className="text-left text-sm text-foreground hover:no-underline">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-foreground/85">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Band>
    </>
  );
}
