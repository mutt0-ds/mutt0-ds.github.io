// @ts-check
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'yaml';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypeLinkIcons from './src/lib/rehype-link-icons.ts';
import { slugify } from './src/lib/slugify.ts';
import { isThinBook } from './src/lib/seo.ts';

const SITE = 'https://mutto.fyi';

/** @param {string} dir @returns {string[]} */
function listMarkdown(dir) {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.md'))
    .map((f) => join(dir, f));
}

/** @param {string} file */
function readMarkdown(file) {
  const [, fm = '', ...rest] = readFileSync(file, 'utf8').split(/^---\s*$/m);
  /** @type {Record<string, any>} */
  const data = parse(fm) ?? {};
  return { data, body: rest.join('---') };
}

// Mirrors the URL logic in src/content.config.ts and the page routes.
function buildSitemapData() {
  /** @type {Map<string, Date>} */
  const lastmod = new Map();
  /** @type {Set<string>} */
  const thinBooks = new Set();
  /** @param {Date[]} dates */
  const latest = (dates) => new Date(Math.max(...dates.map((d) => d.getTime())));

  /** @type {Date[]} */
  const postDates = [];
  for (const file of listMarkdown('src/content/posts')) {
    const { lastmod: updated, date, draft } = readMarkdown(file).data;
    if (draft || !(updated ?? date)) continue;
    const id = relative('src/content/posts', file).replace(/\\/g, '/').replace(/\.md$/, '');
    const d = new Date(updated ?? date);
    lastmod.set(`${SITE}/posts/${id}/`, d);
    postDates.push(d);
  }

  /** @type {Date[]} */
  const bookDates = [];
  for (const file of listMarkdown('src/content/books')) {
    const { data, body } = readMarkdown(file);
    const url = `${SITE}/books/${data.slug || slugify(String(data.title ?? ''))}/`;
    if (isThinBook(body)) thinBooks.add(url);
    if (data.finished) {
      const d = new Date(data.finished);
      lastmod.set(url, d);
      bookDates.push(d);
    }
  }

  if (postDates.length) lastmod.set(`${SITE}/posts/`, latest(postDates));
  if (bookDates.length) lastmod.set(`${SITE}/books/`, latest(bookDates));
  lastmod.set(`${SITE}/`, latest([...postDates, ...bookDates]));
  return { lastmod, thinBooks };
}

const { lastmod, thinBooks } = buildSitemapData();

// https://astro.build/config
export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Tag pages and thin book notes are noindex; keeping them out focuses crawl budget on posts.
      filter: (page) => !page.startsWith(`${SITE}/tags/`) && !thinBooks.has(page),
      // Separate files so Search Console reports indexing per section.
      chunks: {
        posts: (item) => (item.url.startsWith(`${SITE}/posts/`) ? item : undefined),
        books: (item) => (item.url.startsWith(`${SITE}/books/`) ? item : undefined),
      },
      serialize(item) {
        const date = lastmod.get(item.url);
        if (date) item.lastmod = date.toISOString();
        return item;
      },
    }),
  ],
  markdown: {
    processor: unified({ rehypePlugins: [rehypeLinkIcons] }),
  },
});
