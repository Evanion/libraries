import { join } from 'node:path';

import { writeLlms } from './llms.mjs';

/**
 * Writes `llms.txt` into the static export, from `postbuild`.
 *
 * `llms.mjs` carries which pages it lists. It runs after the `.md` siblings,
 * which it links and reads titles from, and after the sitemap, whose page list
 * it shares.
 */

const sections = writeLlms(join(import.meta.dirname, '..', 'out'));
const pages = sections.reduce(
  (total, section) => total + section.pages.length,
  0,
);

console.log(
  `wrote llms.txt with ${pages} pages in ${sections.length} sections to apps/docs/out`,
);
