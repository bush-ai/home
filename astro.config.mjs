import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import { origin, publicPath } from './src/seo.js';

const base = process.env.SITE_BASE || '/';

export default defineConfig({
  site: origin,
  base,
  integrations: [{
    name: 'bushai-sitemap',
    hooks: {
      async 'astro:build:done'({ pages, dir }) {
        const urls = new Set();
        for (const { pathname } of pages) {
          const path = publicPath('/' + pathname.replace(/^\/+/, ''), base);
          if (/^\/(?:404|500|_astro|internal|private)(?:\/|$)/i.test(path) || /\.[^/]+\/$/.test(path)) continue;
          const html = await readFile(new URL('./' + path.slice(1) + 'index.html', dir), 'utf8');
          if (/<meta\s+[^>]*name=["'](?:robots|googlebot|bingbot)["'][^>]*content=["'][^"']*\bnoindex\b/i.test(html)) continue;
          urls.add(new URL(path, origin).href);
        }
        const entries = [...urls].sort().map(url => `  <url><loc>${url.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</loc></url>`);
        await writeFile(new URL('sitemap.xml', dir), ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, '</urlset>', ''].join('\n'));
      },
    },
  }],
});
