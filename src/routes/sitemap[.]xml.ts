import { createFileRoute } from '@tanstack/react-router';
import { services, categories, lastRead, slugify } from '@/lib/services';
import { SITE_ORIGIN } from '@/lib/site';
export const Route = createFileRoute('/sitemap.xml')({ server: { handlers: { GET: () => {
  const paths: { path: string; lastmod?: string }[] = [...['/', '/about', '/privacy', '/tools/calculator', ...categories.map(c => `/category/${slugify(c)}`)].map(path => ({ path })), ...services.map(s => ({ path: `/cancel/${s.id}`, lastmod: lastRead(s) }))];
  const escape = (s: string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(({ path, lastmod }) => `<url><loc>${escape(SITE_ORIGIN + path)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
} } } });
