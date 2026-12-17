import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

import { ASK_NOTE } from './ask.mjs';
import { siblingPath, writeLlms } from './llms.mjs';

/**
 * The invariant: `llms.txt` links the `.md` sibling of every page the sitemap
 * lists and of no other, titled as the sibling titles itself.
 *
 * Against a fixture export, because the real one is only there after a build.
 */

const exports = [];

afterAll(() => {
  for (const out of exports) rmSync(out, { recursive: true, force: true });
});

const page = (robots) =>
  `<!doctype html><html><head>${robots ? `<meta name="robots" content="${robots}"/>` : ''}<title>x</title></head><body></body></html>`;

function fixture(files) {
  const out = mkdtempSync(join(tmpdir(), 'docs-llms-'));
  exports.push(out);

  for (const [path, contents] of Object.entries(files)) {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), contents);
  }

  return out;
}

describe('siblingPath', () => {
  it('names a section index index.md and any other page by its slug', () => {
    expect(siblingPath('/docs/urn/')).toBe('/docs/urn/index.md');
    expect(siblingPath('/docs/urn/api/')).toBe('/docs/urn/api.md');
    expect(siblingPath('/docs/acl/guides/fields/')).toBe(
      '/docs/acl/guides/fields.md',
    );
  });
});

describe('llms.txt', () => {
  const out = fixture({
    CNAME: 'libs.example.com\n',
    'index.html': page(),
    'docs/urn/index.html': page(),
    'docs/urn/index.md': '## Search\n\nx\n\n# URN\n\nbody',
    'docs/urn/api/index.html': page(),
    'docs/urn/api.md': '## Search\n\nx\n\n# API reference\n\nbody',
    'docs/acl/index.html': page(),
    'docs/acl/index.md': '# ACL\n',
    'docs/next/urn/index.html': page('noindex,follow'),
    'docs/next/urn/index.md': '# URN next\n',
  });
  writeLlms(out);
  const text = readFileSync(join(out, 'llms.txt'), 'utf8');

  it('opens with the title, the summary and the Ask section', () => {
    expect(text).toMatch(/^# Evanion Libraries\n\n> .+\n\n## Search\n\n/);
    expect(text).toContain(ASK_NOTE);
  });

  it('titles each section by its index page and lists that page first', () => {
    expect(text).toContain(
      '## URN\n\n- [URN](https://libs.example.com/docs/urn/index.md)\n- [API reference](https://libs.example.com/docs/urn/api.md)',
    );
    expect(text).toContain(
      '## ACL\n\n- [ACL](https://libs.example.com/docs/acl/index.md)',
    );
  });

  it('leaves out pages the sitemap leaves out', () => {
    expect(text).not.toContain('/docs/next/');
  });
});
