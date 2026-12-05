import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  jsonLd?: Record<string, unknown> | null;
}

export function SeoHead({ title, description, canonicalPath, jsonLd }: SeoHeadProps) {
  useEffect(() => {
    const fullTitle = title.includes('VONG ELECTRONICS') ? title : `${title} | VONG ELECTRONICS`;
    document.title = fullTitle;

    const ensureMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    ensureMeta('name', 'description', description);
    ensureMeta('property', 'og:title', fullTitle);
    ensureMeta('property', 'og:description', description);

    const origin = (import.meta.env.VITE_SITE_URL as string | undefined) || window.location.origin;
    const canonicalHref = `${origin.replace(/\/+$/, '')}${canonicalPath ?? window.location.pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);

    const ldId = 'vong-structured-data';
    const existingLd = document.getElementById(ldId);
    if (jsonLd) {
      const script = existingLd ?? document.createElement('script');
      script.id = ldId;
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingLd) document.head.appendChild(script);
    } else if (existingLd) {
      existingLd.remove();
    }
  }, [title, description, canonicalPath, jsonLd]);

  return null;
}
