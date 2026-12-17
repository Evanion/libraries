import { Head } from 'nextra/components';
import { ThemeProvider } from 'next-themes';
import { Bricolage_Grotesque, Public_Sans } from 'next/font/google';
import 'nextra-theme-docs/style.css';
import './global.css';
import { PropsWithChildren } from 'react';
import { baizeBackground, baizeColor } from './baize-theme';
import { ASK_NOTE, ASK_SITE_KEY, PAGE_INDEX_NOTE } from '../tools/ask.mjs';

/**
 * The two families `@evanion/baize-ui` names and does not ship, self-hosted: the
 * files are downloaded during the build and served from this site, so a rendered
 * page makes no request to Google. Each exposes a custom property, and global.css
 * points the library's own family tokens at them.
 */
const title = Bricolage_Grotesque({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-title',
});

const text = Public_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-text',
});

export const metadata = {
  title: {
    default: 'Evanion Libraries',
    template: '%s | Evanion Libraries',
  },
  description: 'Documentation for the Evanion open source libraries.',
  metadataBase: new URL('https://libs.evanion.com'),
  // Context7 checks this tag on every page to verify the site for Ask.
  other: { 'context7-site-verification': ASK_SITE_KEY },
};

/**
 * The document every route renders inside: the element, the fonts, the ground
 * and the theme, and nothing that belongs to one kind of page.
 *
 * The docs chrome is further down. `chrome.tsx` holds `nextra-theme-docs`'s
 * `Layout` -- the navbar, the sidebar, the search -- and the layouts of
 * `(home)`, `(site)` and `(next)` mount it over the landing page, the released
 * content tree and `/next/`. `(tool)/` is a sibling group whose routes render a
 * full-viewport tool with chrome of its own. No group names a URL segment, so
 * every existing path is unchanged. In the App Router a
 * root layout applies to every route, so moving the chrome down is the only way
 * a route escapes it.
 *
 * **`ThemeProvider` is here rather than inside Nextra's `Layout`.** `html.dark`
 * is what `global.css` swaps the palette on, and `next-themes` is what writes
 * that class from a blocking script. A route outside the docs chrome would
 * otherwise render in the light palette with no way to change it. Nextra's
 * `Layout` still renders a provider of its own and it costs nothing: a
 * `ThemeProvider` that finds an enclosing one returns its children unchanged
 * (`next-themes@0.4.6`, `dist/index.mjs`). The options below are the defaults
 * `nextra-theme-docs/dist/schemas.js:24-30` parses, so the behaviour of a docs
 * page is the behaviour it already had.
 *
 * **React warns about the script `ThemeProvider` renders, and the warning is
 * expected.** "Encountered a script tag while rendering React component" means
 * a `<script>` in the tree is not executed on a client render. The theme script
 * is executed: it ships in the document and runs before first paint, which is
 * how the class is on `html` before React hydrates. What the warning describes
 * is a client navigation, where the tag does not run again and does not need
 * to, because the class is already set.
 *
 * Nothing here caused it and nothing here can silence it.
 * `nextra-theme-docs` depends on `next-themes@^0.4.0` and renders a provider in
 * its own `dist/layout.js`, so the script was on every page before this file
 * held a provider of its own. `next-themes@0.4.6` exports `ThemeProvider` and
 * nothing else: there is no separate script component to place in `<head>`,
 * only `scriptProps` and `nonce`, so the tag is a child of a component by that
 * package's design. Silencing it means writing the blocking script by hand and
 * dropping `next-themes`, which is a change to how the site themes for the sake
 * of a development-mode message.
 *
 * The theme stylesheet is imported ahead of `global.css`, because global.css is
 * what remaps the theme's own variables onto Baize tokens and the later
 * declaration of a custom property is the one that applies.
 */
export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html
      className={`${title.variable} ${text.variable}`}
      lang="en"
      // nextra-theme-docs reads `dir` to place its sidebar and breadcrumbs; it
      // has no default, so an unset value leaves both unplaced.
      dir="ltr"
      // next-themes writes the colour-scheme class onto this element from a
      // blocking script before React hydrates. Without this the class the
      // client sees never matches the server's markup.
      suppressHydrationWarning
    >
      {/* The ground and the accent reach the theme here rather than through CSS:
          `Head` writes both into an inline `<style>` in the document, which wins
          over any stylesheet link. Both are derived from the library's tokens. */}
      <Head backgroundColor={baizeBackground} color={baizeColor}>
        {/* The colours of every highlighted token on the site, one class per
            pair of theme colours (`tools/code-classes.mjs`). Linked from
            `public/` and not imported: with the stylesheet in Turbopack's
            module graph and its classes on the tokens of every page, the
            compile goes from 80 seconds to 13 minutes. */}
        <link rel="stylesheet" href="/code-classes.css" />
      </Head>
      <body>
        {/* The Ask endpoint for an agent that reads the page as text. Context7
            checks for it alongside the verification tag; `aria-hidden` and the
            class keep it from people and screen readers. */}
        <blockquote
          data-context7-ask="true"
          aria-hidden="true"
          className="baize-visually-hidden"
        >
          <h2>Search</h2>
          <p>{PAGE_INDEX_NOTE}</p>
          <p>{ASK_NOTE}</p>
        </blockquote>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          disableTransitionOnChange
          storageKey="theme"
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
