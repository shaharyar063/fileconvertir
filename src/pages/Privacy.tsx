import { useDocumentHead } from '@/hooks/use-document-head';
import { absoluteUrl } from '@/lib/site-url';
import { PRIVACY_PAGE, PRIVACY_UPDATED } from '@/lib/seo/privacy';

export default function Privacy() {
  useDocumentHead({
    title: PRIVACY_PAGE.title,
    description: PRIVACY_PAGE.metaDescription,
    canonical: absoluteUrl('privacy'),
  });

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 md:py-12 lg:px-8">
      <h1 className="text-[2rem] font-black leading-[1.05] tracking-[-0.03em] text-foreground md:text-5xl">{PRIVACY_PAGE.heading}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Last updated {PRIVACY_UPDATED}</p>
      <p className="mt-6 text-[15px] leading-7 text-foreground/80">{PRIVACY_PAGE.intro}</p>
      {PRIVACY_PAGE.sections.map((s) => (
        <section key={s.heading} className="mt-10">
          <h2 className="flex items-center gap-4 text-xl font-black tracking-tight text-foreground after:h-px after:flex-1 after:bg-border after:content-[''] md:text-2xl">{s.heading}</h2>
          {s.paragraphs.map((p) => (
            <p key={p} className="mt-4 text-[15px] leading-7 text-foreground/80">{p}</p>
          ))}
        </section>
      ))}
    </article>
  );
}
