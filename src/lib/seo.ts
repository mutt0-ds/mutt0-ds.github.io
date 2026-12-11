export const SITE_NAME = 'mutto.fyi';
export const SITE_URL = 'https://mutto.fyi/';

export const author = {
  '@type': 'Person',
  '@id': `${SITE_URL}#person`,
  name: 'Davide Muttoni',
  url: SITE_URL,
  sameAs: ['https://github.com/mutt0-ds', 'https://www.linkedin.com/in/davide-muttoni-77b134194/'],
};

export const authorRef = { '@id': author['@id'] };

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// Book pages with only a rating and a line or two read as thin content and drag down crawl priority for the whole site.
const THIN_BOOK_WORDS = 100;

export function isThinBook(body: string | undefined): boolean {
  return (body ?? '').split(/\s+/).filter(Boolean).length < THIN_BOOK_WORDS;
}
