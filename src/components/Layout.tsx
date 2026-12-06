import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronRight, Flame, Home, LayoutGrid, Search, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { CategoryIcon } from './CategoryIcon';
import { SearchDialog } from './SearchDialog';
import { SiteFooter } from './SiteFooter';
import { ThemeToggle } from './ThemeToggle';
import { SHELL_CATEGORIES } from '@/lib/shell-data';

/** Scroll to the #hash target, or to the top on every page change. */
function useScrollOnNavigate() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

function Logo({ className = '' }: { className?: string }) {
  return (
    <Link
      to="/"
      aria-label="FileConvertir — Home"
      className={`flex items-center gap-2.5 rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/50 ${className}`}
    >
      <BrandLogo className="h-8 w-8 shrink-0" />
      <span className="text-[17px] font-black tracking-tight text-foreground">FileConvertir</span>
    </Link>
  );
}

function Sidebar({ onSearch }: { onSearch: () => void }) {
  const { pathname } = useLocation();
  const link = 'flex items-center gap-3 rounded-[10px] px-2.5 py-2 text-sm font-bold text-foreground transition-colors hover:bg-foreground/5';
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-border bg-shell lg:flex">
      <div className="flex h-14 items-center px-4">
        <Logo />
      </div>
      <div className="px-3">
        <button
          type="button"
          onClick={onSearch}
          className="flex h-10 w-full items-center gap-2 rounded-[10px] border border-border bg-card px-3 text-sm text-muted-foreground shadow-sm transition-colors hover:border-foreground/30"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span className="flex-1 text-left font-medium">Search</span>
          <kbd className="rounded-md border border-border px-1.5 py-0.5 text-[10px] font-bold">{isMac ? '⌘' : 'Ctrl'} K</kbd>
        </button>
      </div>
      <nav aria-label="Site navigation" className="mt-3 flex-1 overflow-y-auto px-3 pb-3">
        <NavLink to="/" end className={({ isActive }) => `${link} ${isActive ? 'bg-brand text-brand-foreground hover:bg-brand' : ''}`}>
          <Home className="h-[18px] w-[18px]" aria-hidden="true" /> Home
        </NavLink>
        <p className="mb-1 mt-5 px-2.5 text-[11px] font-black uppercase tracking-wider text-muted-foreground">Convert</p>
        {SHELL_CATEGORIES.map((c) => (
          <details key={c.key} className="group" open={c.formats.some((f) => f.slug === pathname)}>
            <summary className={`${link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
              <CategoryIcon category={c.key} className="h-7 w-7" />
              <span className="flex-1">{c.label}</span>
              <span className="text-[11px] font-bold text-muted-foreground">{c.count}</span>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-open:rotate-90" aria-hidden="true" />
            </summary>
            <ul className="mb-1 ml-[22px] flex flex-wrap gap-1 border-l border-border py-1 pl-3">
              {c.formats.map((f) => (
                <li key={f.slug}>
                  <NavLink
                    to={f.slug}
                    className={({ isActive }) =>
                      `block rounded-md px-2 py-1 text-xs font-bold ${isActive ? 'bg-brand text-brand-foreground' : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'}`
                    }
                  >
                    {f.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </nav>
      <div className="border-t border-border p-3">
        <NavLink to="/privacy/" className={({ isActive }) => `${link} ${isActive ? 'bg-foreground/5' : ''}`}>
          <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" /> Privacy
        </NavLink>
      </div>
    </aside>
  );
}

function TopBar({ onSearch }: { onSearch: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur lg:px-8">
      <Logo className="lg:hidden" />
      <div className="flex-1" />
      <span className="hidden items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5 text-xs font-bold text-success sm:inline-flex">
        <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
        Runs in your browser
      </span>
      <button
        type="button"
        onClick={onSearch}
        aria-label="Search converters"
        className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-border bg-card text-foreground shadow-sm transition-colors hover:bg-secondary lg:hidden"
      >
        <Search className="h-4 w-4" />
      </button>
      <ThemeToggle />
    </header>
  );
}

function BottomBar({ onSearch }: { onSearch: () => void }) {
  const tab = 'flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold text-muted-foreground';
  const active = ({ isActive }: { isActive: boolean }) => `${tab} ${isActive ? 'text-foreground' : ''}`;
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t border-border bg-shell/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <NavLink to="/" end className={active}><Home className="h-5 w-5" aria-hidden="true" />Home</NavLink>
      <NavLink to="/#categories" className={tab}><LayoutGrid className="h-5 w-5" aria-hidden="true" />Browse</NavLink>
      <div className="flex flex-1 justify-center">
        <button
          type="button"
          onClick={onSearch}
          aria-label="Search converters"
          className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full border-4 border-background bg-brand text-brand-foreground shadow-lg active:scale-95"
        >
          <Search className="h-6 w-6" strokeWidth={2.5} />
        </button>
      </div>
      <NavLink to="/#popular" className={tab}><Flame className="h-5 w-5" aria-hidden="true" />Popular</NavLink>
      <NavLink to="/privacy/" className={active}><ShieldCheck className="h-5 w-5" aria-hidden="true" />Privacy</NavLink>
    </nav>
  );
}

export function Layout() {
  useScrollOnNavigate();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openSearch = () => setSearchOpen(true);
  return (
    <div className="min-h-screen bg-background">
      <Sidebar onSearch={openSearch} />
      <div className="flex min-h-screen flex-col lg:pl-[248px]">
        <TopBar onSearch={openSearch} />
        <main className="flex-1">
          <Outlet />
        </main>
        <SiteFooter />
        <div className="h-16 lg:hidden" aria-hidden="true" />
      </div>
      <BottomBar onSearch={openSearch} />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
