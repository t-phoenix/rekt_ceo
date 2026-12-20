import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'story-research-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const script = join(dir, 'scripts/research-rekt-stories.mjs');
  const out = join(dir, 'research/rekt-stories');
  mkdirSync(join(dir, 'scripts'));
  mkdirSync(out, { recursive: true });
  copyFileSync(new URL('./research-rekt-stories.mjs', import.meta.url), script);
  writeFileSync(join(dir, '.env'), '');
  const env = process.env;
  process.env = { REKT_STORY_PROVIDER: 'blipbird', BLIPBIRD_API_KEY: 'test',
    TWITTERAPI_IO_KEY: 'old', TWITTERAPI_IO_BASE: 'https://legacy.invalid' };
  t.after(() => { process.env = env; });
  t.mock.method(console, 'log', () => {});
  t.mock.method(console, 'error', () => {});
  return { run: () => import(pathToFileURL(script).href), corpus: join(out, 'corpus.json') };
}

test('story collection uses the chosen provider and deduplicates across searches', async (t) => {
  const { run, corpus } = fixture(t);
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push([new URL(url), init]);
    return Response.json({ tweets: [{ id: '7', text: 'I got rekt' }], has_next_page: true });
  });
  await run();
  assert.deepEqual(calls.map(([url]) => url.searchParams.get('queryType')),
    ['Latest', 'Latest', 'Latest', 'Latest', 'Latest', 'Top']);
  for (const [url, init] of calls) {
    assert.equal(url.origin + url.pathname, 'https://api.blipbird.com/twitter/tweet/advanced_search');
    assert.equal(init.headers['X-API-Key'], 'test');
    assert.equal(init.redirect, 'error');
  }
  const data = JSON.parse(readFileSync(corpus, 'utf8'));
  assert.equal(data.source, 'Blipbird advanced_search');
  assert.equal(data.uniqueTweets, 1);
});

test('a total outage does not erase the archive', async (t) => {
  const { run, corpus } = fixture(t);
  writeFileSync(corpus, 'prior');
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 410 }));
  await assert.rejects(run, /All story searches failed/);
  assert.equal(readFileSync(corpus, 'utf8'), 'prior');
});

test('the legacy key cannot authorize Blipbird', async (t) => {
  const { run } = fixture(t);
  delete process.env.BLIPBIRD_API_KEY;
  const request = t.mock.method(globalThis, 'fetch', async () => {});
  await assert.rejects(run, /BLIPBIRD_API_KEY/);
  assert.equal(request.mock.callCount(), 0);
});
