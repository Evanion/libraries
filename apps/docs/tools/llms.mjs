import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { ASK_NOTE } from './ask.mjs';
import { DOCS } from './docs-path.mjs';
import { indexedPaths } from './sitemap.mjs';

/**
 * `llms.txt`: the page index an agent reads first, in the format llmstxt.org
 * gives. A title, a one-line summary, the Context7 Ask section, then one H2
 * per documentation section listing the `.md` sibling of each of its pages.
 *
 * The pages are the ones the sitemap lists, so `/next/` and the superseded
 * release lines stay out for the reason `sitemap.mjs` gives, and a section
 * added later is listed with no edit here. Each link names the sibling and
 * not the HTML page, and its text is the sibling's own `# ` title.
 *
 * Built from `out/` after the siblings are written, because the export is what
 * decides which pages and siblings exist.
 */

/** The `.md` sibling of a docs page: `/docs/urn/api/` is `/docs/urn/api.md`, `/docs/urn/` is `/docs/urn/index.md`. */
export function siblingPath(path) {
  const segments = path.slice(DOCS.length + 1, -1).split('/');

  return segments.length === 1
    ? `${DOCS}/${segments[0]}/index.md`
    : `${DOCS}/${segments.join('/')}.md`;
}

/** The text of the first `# ` heading in a markdown document. */
export function title(markdown) {
  return markdown.match(/^# (.+)$/m)?.[1].trim();
}

/**
 * The document, from the sections in the order they are listed.
 *
 * @param {string} origin
 * @param {{ title: string, pages: { title: string, path: string }[] }[]} sections
 */
export function llmsDocument(origin, sections) {
  const body = sections
    .map(
      (section) =>
        `## ${section.title}\n\n${section.pages
          .map((page) => `- [${page.title}](${origin}${page.path})`)
          .join('\n')}`,
    )
    .join('\n\n');

  return `# Evanion Libraries

> TypeScript libraries published under the @evanion npm scope. Each link below is the Markdown copy of one documentation page.

## Search

${ASK_NOTE}

${body}
`;
}

/**
 * The sections of the export's indexed docs pages, each titled by its index
 * page and listing that page first.
 *
 * @param {string} out the static export
 */
export function llmsSections(out) {
  const sections = new Map();

  for (const path of indexedPaths(out)) {
    if (!path.startsWith(`${DOCS}/`)) continue;

    const sibling = siblingPath(path);
    const file = join(out, sibling.slice(1));
    if (!existsSync(file)) continue;

    const name = path.slice(DOCS.length + 1).split('/')[0];
    const pages = sections.get(name) ?? [];
    const page = { title: title(readFileSync(file, 'utf8')), path: sibling };

    if (sibling.endsWith(`/${name}/index.md`)) pages.unshift(page);
    else pages.push(page);
    sections.set(name, pages);
  }

  return [...sections.values()].map((pages) => ({
    title: pages[0].title,
    pages,
  }));
}

/**
 * Writes `llms.txt` into the export, on the origin `public/CNAME` gives GitHub
 * Pages, the way `sitemap.mjs` names it.
 *
 * @param {string} out the static export
 */
export function writeLlms(out) {
  const cname = join(out, 'CNAME');
  const origin = `https://${existsSync(cname) ? readFileSync(cname, 'utf8').trim() : 'localhost'}`;
  const sections = llmsSections(out);

  writeFileSync(join(out, 'llms.txt'), llmsDocument(origin, sections));

  return sections;
}
