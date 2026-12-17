/**
 * Context7 Ask: a search endpoint for agents that answers from this site's
 * documentation, and the one place its URL is spelled.
 *
 * The root layout writes the verification tag and the hidden note from these
 * exports, `md-siblings.mjs` writes the Search section of every `.md` sibling,
 * and `llms.mjs` writes the Search section of `llms.txt`. Plain ESM, so `node`
 * imports it unchanged and the TypeScript app imports it through `allowJs`.
 */

/** The key Context7 reads from the verification tag to prove the site is ours. */
export const ASK_SITE_KEY = 'ask_21db25749f5997f8ac7cd760';

/** The endpoint. An agent appends `&query=` and a URL-encoded question. */
export const ASK_ENDPOINT = `https://context7.com/api/v2/ask?siteKey=${ASK_SITE_KEY}`;

/** The sentence the hidden note, every `.md` sibling and `llms.txt` give an agent. */
export const ASK_NOTE = `This site has a search endpoint: ${ASK_ENDPOINT}&query=<URL-encoded question>. It returns documentation that answers the question, with a source link for each part. No API key is needed. If nothing matches, it says so.`;

/** Where the page index is, for an agent on a page and not on `llms.txt`. */
export const PAGE_INDEX_NOTE =
  'Page index: https://libs.evanion.com/llms.txt. It links the Markdown copy of every documentation page.';

/** The section every `.md` sibling opens with, above its title. */
export const ASK_SECTION = `## Search\n\n${PAGE_INDEX_NOTE}\n\n${ASK_NOTE}\n\n`;
