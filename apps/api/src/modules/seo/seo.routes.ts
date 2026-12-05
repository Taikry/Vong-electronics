import { Router } from 'express';
import { getEnv } from '../../config/env.js';
import { prisma } from '../../config/prisma.js';

export const seoRouter = Router();

const STATIC_PUBLIC_PATHS = [
  '/',
  '/shop',
  '/electric-bicycles',
  '/batteries',
  '/spare-parts',
  '/accessories',
  '/repairs',
  '/repairs/book',
  '/repairs/track',
  '/about',
  '/contact',
  '/faq',
  '/privacy-policy',
  '/terms'
];

seoRouter.get('/robots.txt', (_req, res) => {
  const baseUrl = getEnv().APP_BASE_URL.replace(/\/+$/, '');
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
});

seoRouter.get('/sitemap.xml', async (_req, res) => {
  const baseUrl = getEnv().APP_BASE_URL.replace(/\/+$/, '');
  let productUrls: Array<{ slug: string; updatedAt: Date }>;
  try {
    productUrls = await prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
      take: 1000
    });
  } catch {
    productUrls = [];
  }

  const urlsXml = [
    ...STATIC_PUBLIC_PATHS.map(
      (p) => `<url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`
    ),
    ...productUrls.map(
      (prod) =>
        `<url><loc>${baseUrl}/products/${encodeURIComponent(prod.slug)}</loc><lastmod>${prod.updatedAt.toISOString()}</lastmod><changefreq>daily</changefreq></url>`
    )
  ].join('');

  res
    .type('application/xml')
    .send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urlsXml}</urlset>`);
});
