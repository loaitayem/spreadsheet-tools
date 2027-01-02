import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

for (const page of ['index.html', 'es/index.html']) {
  test(`${page} enforces strict zero-script CSP and no-referrer`, () => {
    const html = readFileSync(join(root, page), 'utf8');
    assert.match(html, /<meta name="referrer" content="no-referrer">/);
    const m = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
    assert.ok(m, 'Missing CSP meta tag');
    const policy = m[1];
    assert.doesNotMatch(policy, /unsafe-inline|unsafe-eval/);
    for (const dir of ["default-src 'none'", "style-src 'self'", "img-src 'self' data:", "base-uri 'none'", "form-action 'none'"]) {
      assert.ok(policy.includes(dir), `Missing CSP directive: ${dir}`);
    }
    assert.doesNotMatch(html, /<script\b|<iframe\b|<object\b|<embed\b|\son\w+=/i);
  });
}

test('.gitignore blocks secrets and build artifacts', () => {
  const gi = readFileSync(join(root, '.gitignore'), 'utf8');
  for (const pat of ['.env', '*.pem', '*.key', 'node_modules/']) {
    assert.ok(gi.includes(pat), `Missing .gitignore entry: ${pat}`);
  }
});
