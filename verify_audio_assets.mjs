import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const root = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/audio/manifest.json'), 'utf8'));
assert.equal(manifest.words.length, 105);
assert.equal(manifest.voices.length, 5);
const seen = new Set();
for (const word of manifest.words) {
  assert.equal(Object.keys(word.files).length, 5);
  for (const voice of manifest.voices) {
    const url = word.files[voice];
    assert.ok(url.startsWith('/audio/'));
    assert.ok(!seen.has(url), `Duplicate asset: ${url}`);
    seen.add(url);
    const target = path.join(root, 'public', url.slice(1));
    const bytes = fs.readFileSync(target);
    assert.ok(bytes.length > 44, `Empty asset: ${url}`);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WAVE');
  }
}
assert.equal(seen.size, 525);
console.log('Verified: 105 words, 5 voices, 525 unique WAV assets.');
