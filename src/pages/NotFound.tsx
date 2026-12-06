import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useDocumentHead } from '@/hooks/use-document-head';

const NotFound = () => {
  const location = useLocation();

  useDocumentHead({
    title: 'Page Not Found — FileConvertir',
    description: 'The page you are looking for does not exist. Return to FileConvertir to convert files in your browser.',
    noindex: true,
  });

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background">
      <div className="text-center px-4">
        <p className="mb-4 text-6xl font-black tracking-tight"><span className="rounded-lg bg-brand px-3 text-brand-foreground">404</span></p>
        <h1 className="mb-3 text-2xl font-black tracking-tight text-foreground">Page not found</h1>
        <p className="mb-6 text-base text-muted-foreground">
          Sorry, we could not find that page.
        </p>
        <Link
          to="/"
          className="inline-flex items-center h-11 rounded-[10px] bg-brand px-5 text-sm font-black text-brand-foreground shadow-sm transition-all hover:brightness-95"
        >
          Back to FileConvertir
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
