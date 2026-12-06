import { converterRoutes, formatPages } from './converters';
import {
  getFormatSEO,
  getHomepageSEO,
  getSourceFormatSEO,
} from './seo-content';
import {
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildHowToSchema,
} from './seo-jsonld';
import { getAllSitewideNavLinks, getPrerenderInternalLinks } from './site-navigation';
import { getConversionPage } from './seo/pages';
import type { ConversionPage } from './seo/pages/types';
import { formatLabel } from './format-label';
import { SITE_URL, absoluteUrl } from './site-url';
import { PRIVACY_PAGE } from './seo/privacy';

export { SITE_URL };

export interface PrerenderPageMeta {
  /** URL path without leading slash, e.g. `png-to-jpg`. Empty string = homepage. */
  path: string;
  title: string;
  description: string;
  canonical: string;
  heading: string;
  jsonLd?: object[];
  /** Emit robots noindex,follow (thin template pages). */
  noindex?: boolean;
  /** Visible description under the H1: when set, the static shell shows the heading at once (and the hidden copy drops its own). */
  intro?: string;
  /** Static, crawlable body content placed inside #root (replaced by React on load). */
  bodyHtml?: string;
}

interface BodyParts {
  heading: string;
  description: string;
  paragraphs?: (string | undefined)[];
  steps?: { name: string; text: string }[];
  listTitle?: string;
  list?: string[];
  infoBlocks?: { title: string; text: string }[];
  faqs?: { q: string; a: string }[];
  article?: { heading: string; paragraphs: string[] }[];
}

const e = (v: string) => escapeHtml(v);

function buildBodyHtml(p: BodyParts): string {
  const out: string[] = [`<h1>${e(p.heading)}</h1>`, `<p>${e(p.description)}</p>`];
  for (const para of p.paragraphs ?? []) if (para) out.push(`<p>${e(para)}</p>`);
  if (p.steps?.length) {
    out.push(`<h2>How to ${e(p.heading)}</h2><ol>`);
    for (const st of p.steps) out.push(`<li><strong>${e(st.name)}</strong> ${e(st.text)}</li>`);
    out.push('</ol>');
  }
  for (const b of p.infoBlocks ?? []) out.push(`<h2>${e(b.title)}</h2><p>${e(b.text)}</p>`);
  for (const sec of p.article ?? []) {
    out.push(`<h2>${e(sec.heading)}</h2>`);
    for (const para of sec.paragraphs) out.push(`<p>${e(para)}</p>`);
  }
  if (p.list?.length) {
    out.push(`<h2>${e(p.listTitle ?? 'Use cases')}</h2><ul>`);
    for (const li of p.list) out.push(`<li>${e(li)}</li>`);
    out.push('</ul>');
  }
  if (p.faqs?.length) {
    out.push('<h2>Frequently Asked Questions</h2>');
    for (const f of p.faqs) out.push(`<h3>${e(f.q)}</h3><p>${e(f.a)}</p>`);
  }
  return out.join('\n');
}


/** Static HTML for a conversion page: same four sections as the rendered page. */
function conversionBodyHtml(page: ConversionPage, pair: string, source: string): string {
  const out: string[] = [`<h1>${e(page.heading)}</h1>`, `<p>${e(page.description)}</p>`];
  out.push(`<h2>How to Convert ${e(pair)}</h2><ol>`);
  for (const st of page.steps) out.push(`<li><h3>${e(st.name)}</h3><p>${e(st.text)}</p></li>`);
  out.push('</ol>');
  out.push(`<h2>Understanding ${e(pair)} Conversion</h2>`);
  for (const p of page.understanding.paragraphs) out.push(`<p>${e(p)}</p>`);
  for (const g of page.understanding.graphics) out.push(`<p>${e(g.caption)}</p>`);
  for (const sub of page.understanding.subsections ?? []) {
    out.push(`<h3>${e(sub.heading)}</h3>`);
    for (const p of sub.paragraphs) out.push(`<p>${e(p)}</p>`);
  }
  out.push(`<h2>Why and When to Convert ${e(pair)}</h2><ul>`);
  for (const s of page.whyWhen.scenarios) out.push(`<li><strong>${e(s.title)}.</strong> ${e(s.text)}</li>`);
  out.push('</ul>');
  out.push(`<h3>When to keep the ${e(source)} instead</h3><p>${e(page.whyWhen.keepOriginal)}</p>`);
  out.push('<h2>Frequently Asked Questions</h2>');
  for (const f of page.faqs) out.push(`<h3>${e(f.q)}</h3><p>${e(f.a)}</p>`);
  return out.join('\n');
}

export function getAllPrerenderPages(): PrerenderPageMeta[] {
  const home = getHomepageSEO();
  const pages: PrerenderPageMeta[] = [
    {
      path: '',
      title: home.title,
      description: home.metaDescription,
      canonical: `${SITE_URL}/`,
      heading: home.heading,
      intro: home.description,
      bodyHtml: buildBodyHtml({
        heading: home.heading,
        description: home.description,
        steps: home.content.howItWorks,
        infoBlocks: [{ title: 'Why convert in your browser', text: home.content.comparison.rows.map((r) => `${r.label}: ${r.a}, compared with ${r.b}.`).join(' ') }],
        listTitle: 'Limits to know about',
        list: home.content.limits,
        faqs: home.faqs,
      }),
    },
  ];

  for (const route of converterRoutes) {
    const page = getConversionPage(route.slug);
    if (page) {
      const source = formatLabel(route.sourceFormat);
      const pair = `${source} to ${formatLabel(route.targetFormat)}`;
      pages.push({
        path: route.slug,
        title: page.title,
        description: page.metaDescription,
        canonical: absoluteUrl(route.slug),
        heading: page.heading,
        intro: page.description,
        jsonLd: [
          buildHowToSchema(`How to convert ${pair}`, page.steps),
          buildFAQSchema(page.faqs),
          buildBreadcrumbSchema([
            { name: 'Home', url: absoluteUrl() },
            { name: `${source} converter`, url: absoluteUrl(route.sourceFormat) },
            { name: page.heading, url: absoluteUrl(route.slug) },
          ]),
        ],
        bodyHtml: conversionBodyHtml(page, pair, source),
      });
    }
  }

  const sources = new Set(converterRoutes.map((r) => r.sourceFormat));
  for (const source of sources) {
    const seo = getSourceFormatSEO(source);
    pages.push({
      path: source,
      title: seo.title,
      description: seo.metaDescription,
      canonical: absoluteUrl(source),
      heading: seo.heading,
      intro: seo.description,
      bodyHtml: buildBodyHtml({ heading: seo.heading, description: seo.description, paragraphs: [seo.details, seo.longDescription], list: seo.useCases, faqs: seo.faqs }),
      jsonLd: [
        buildFAQSchema(seo.faqs),
        buildBreadcrumbSchema([
          { name: 'Home', url: absoluteUrl() },
          { name: seo.heading, url: absoluteUrl(source) },
        ]),
      ],
    });
  }

  for (const page of formatPages) {
    const seo = getFormatSEO(page.targetFormat);
    pages.push({
      path: page.slug,
      title: seo.title,
      description: seo.metaDescription,
      canonical: absoluteUrl(page.slug),
      heading: seo.heading,
      intro: seo.description,
      bodyHtml: buildBodyHtml({ heading: seo.heading, description: seo.description, paragraphs: [seo.details, seo.longDescription], list: seo.useCases, faqs: seo.faqs }),
      jsonLd: [
        buildFAQSchema(seo.faqs),
        buildBreadcrumbSchema([
          { name: 'Home', url: absoluteUrl() },
          { name: seo.heading, url: absoluteUrl(page.slug) },
        ]),
      ],
    });
  }

  pages.push({
    path: 'privacy',
    title: PRIVACY_PAGE.title,
    description: PRIVACY_PAGE.metaDescription,
    canonical: absoluteUrl('privacy'),
    heading: PRIVACY_PAGE.heading,
    bodyHtml: buildBodyHtml({
      heading: PRIVACY_PAGE.heading,
      description: PRIVACY_PAGE.intro,
      article: PRIVACY_PAGE.sections.map((s) => ({ heading: s.heading, paragraphs: s.paragraphs })),
    }),
  });

  return pages;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


/**
 * Static copy of the site header (same markup and classes as SiteHeader), shown
 * while the JavaScript loads so the page is never blank and nothing jumps when
 * React takes over.
 */
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" class="h-8 w-8 shrink-0" aria-hidden="true"><rect width="32" height="32" rx="7" fill="hsl(var(--foreground))"/><path d="M25 10 L17 15 L17 12.5 L5 12.5 L5 7.5 L17 7.5 L17 5 Z" fill="hsl(var(--background))"/><path d="M7 22 L15 17 L15 19.5 L27 19.5 L27 24.5 L15 24.5 L15 27 Z" fill="hsl(var(--background))"/></svg>`;
const HEADER_SHELL = `<aside class="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-border bg-shell lg:flex">
      <div class="flex h-14 items-center px-4">
        <a href="/" class="flex items-center gap-2.5 rounded-[10px]" aria-label="FileConvertir — Home">LOGO<span class="text-[17px] font-black tracking-tight text-foreground">FileConvertir</span></a>
      </div>
    </aside>
    <header class="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-4 lg:px-8">
      <a href="/" class="flex items-center gap-2.5 rounded-[10px] lg:hidden" aria-label="FileConvertir — Home">LOGO<span class="text-[17px] font-black tracking-tight text-foreground">FileConvertir</span></a>
    </header>`.split('LOGO').join(LOGO_SVG);

/** Static copy of the page's H1 and description (same classes as the React page), so text paints before the script runs. */
function introShell(page: PrerenderPageMeta): string {
  const h = escapeHtml(page.heading);
  const d = escapeHtml(page.intro ?? '');
  if (page.path === '') {
    const accent = 'File Converter';
    const h1 = page.heading.endsWith(accent)
      ? `${escapeHtml(page.heading.slice(0, -accent.length))}<span class="rounded-lg bg-brand px-2 text-brand-foreground [box-decoration-break:clone]">${accent}</span>`
      : h;
    return `<section class="text-foreground"><div class="mx-auto max-w-4xl px-4 py-10 md:py-12 lg:px-8"><header><p class="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-bold text-foreground shadow-sm"><span class="h-2 w-2 rounded-full bg-success" aria-hidden="true"></span>Private by design · No upload</p><h1 class="mt-5 text-[2.5rem] font-black leading-[1.02] tracking-[-0.035em] text-foreground md:text-6xl">${h1}</h1><p class="mt-4 max-w-2xl text-lg font-semibold leading-snug text-foreground md:text-xl">Convert files in your browser. Nothing is uploaded.</p><p class="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">${d}</p></header></div></section>`;
  }
  return `<article class="mx-auto max-w-3xl px-4 py-10 md:py-12 lg:px-8"><header><h1 class="text-[2rem] font-black leading-[1.05] tracking-[-0.03em] text-foreground md:text-5xl">${h}</h1><p class="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">${d}</p></header></article>`;
}

export function injectPageMeta(html: string, page: PrerenderPageMeta): string {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const canonical = escapeHtml(page.canonical);
  const heading = escapeHtml(page.heading);

  let out = html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${description}" />`,
    )
    .replace(
      /<link rel="canonical" href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${canonical}" />`,
    )
    .replace(
      /<meta property="og:title" content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${title}" />`,
    )
    .replace(
      /<meta property="og:description" content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${description}" />`,
    )
    .replace(
      /<meta property="og:url" content="[^"]*"\s*\/?>/,
      `<meta property="og:url" content="${canonical}" />`,
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${title}" />`,
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
      `<meta name="twitter:description" content="${description}" />`,
    );

  const pathForNav = page.path ? `/${page.path}` : '/';
  const pageLinks = getPrerenderInternalLinks(pathForNav);
  const sitewide = getAllSitewideNavLinks();
  const navByHref = new Map<string, string>();
  for (const link of [...pageLinks, ...sitewide]) {
    navByHref.set(link.href, link.label);
  }
  const navItems = [...navByHref.entries()]
    .map(
      ([href, label]) =>
        `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`,
    )
    .join('\n        ');

  // Visually hidden (not display:none): crawlers and screen readers still get the
  // full content, but users never see an unstyled flash before React mounts.
  const body = `<div data-prerender="true" style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;border:0">
      ${page.intro ? (page.bodyHtml ?? '').replace(/^<h1>[\s\S]*?<\/h1>\s*<p>[\s\S]*?<\/p>\n?/, '') : (page.bodyHtml ?? `<h1>${heading}</h1><p>${description}</p>`)}
      <nav aria-label="Site navigation" style="margin-top:2rem">
        <h2 style="font-size:1rem;margin:0 0 0.75rem">All converters</h2>
        <ul style="columns:3;column-gap:1.5rem;font-size:0.75rem;line-height:1.6;list-style:none;padding:0;margin:0">
        ${navItems}
        </ul>
      </nav>
    </div>`;

  if (!out.includes('data-prerender="true"')) {
    // Visible header shell + visually hidden crawler content. React replaces both on mount.
    const [aside, topbar] = HEADER_SHELL.split('</aside>');
    const shellHtml = `<div class="min-h-screen bg-background">${aside}</aside><div class="flex min-h-screen flex-col lg:pl-[248px]">${topbar}<main class="flex-1">${page.intro ? introShell(page) : ''}</main></div></div>`;
    out = out.replace('<div id="root"></div>', `<div id="root">${shellHtml}${body}</div>`);
  }

  if (page.noindex) {
    out = out.replace(
      /<meta name="robots" content="[^"]*"\s*\/?>/,
      '<meta name="robots" content="noindex, follow" />',
    );
  }

  if (page.jsonLd?.length) {
    const jsonLdScript = `<script type="application/ld+json" data-seo-jsonld="prerender">\n${JSON.stringify(page.jsonLd, null, 2)}\n    </script>`;
    // Keep the sitewide WebSite/WebApplication block; add the page schema after it.
    out = out.replace(/(<script type="application\/ld\+json">[\s\S]*?<\/script>)/, `$1\n    ${jsonLdScript}`);
  }

  return out;
}
