import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('dashboard does not use dangerouslySetInnerHTML or http API base', () => {
  const src = fs.readFileSync(new URL('../src/pages/dashboard.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /dangerouslySetInnerHTML/);
  assert.doesNotMatch(src, /http:\/\/api\.example\.com/);
  assert.match(src, /https:\/\/api\.example\.com/);
  assert.match(src, /process\.env\.NEXT_PUBLIC_API_BASE_URL/);
  // Ensure note is rendered as text, not raw HTML.
  assert.match(src, /<p>\{note\}<\/p>/);
});
