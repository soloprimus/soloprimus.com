import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';

// The test adapter uses a real SQLite database. Wrangler also exercises the
// unchanged Worker in workerd; this adapter lets us control time and visitor IPs.
const source = readFileSync(new URL('../workers/index.mjs', import.meta.url), 'utf8')
  .replace("import { DurableObject } from 'cloudflare:workers';", 'class DurableObject { constructor() {} }');
const { default: worker, VisitorCounter, calendarDay, approximateLocation } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

function sqliteStorage(db = new DatabaseSync(':memory:')) {
  return {
    db,
    sql: { exec(query, ...bindings) {
      if (!bindings.length && query.trim().split(';').filter(Boolean).length > 1) { db.exec(query); return {}; }
      const statement = db.prepare(query);
      const rows = statement.columns().length ? statement.all(...bindings) : (statement.run(...bindings), []);
      return { toArray: () => rows, one: () => { assert.equal(rows.length, 1); return rows[0]; } };
    } },
    transactionSync(fn) {
      db.exec('BEGIN');
      try { const result = fn(); db.exec('COMMIT'); return result; }
      catch (error) { db.exec('ROLLBACK'); throw error; }
    },
  };
}
const visit = (counter, ip, location = { country: 'CN', lat: 32, lon: 122 }) => counter.fetch(new Request('https://internal/visit', {
  method: 'POST', body: JSON.stringify({ ip, location }),
}));

test('Article readers deduplicate tabs, isolate articles, expire and survive object restarts', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-21T00:00:00Z') });
  const storage = sqliteStorage();
  let instance = new VisitorCounter({ storage }, {});
  const a = '00000000-0000-4000-8000-000000000001';
  const b = '00000000-0000-4000-8000-000000000002';
  let lastTotal;
  const pulse = async (reader, article = 'what-counts-as-knowledge') => {
    const response = await instance.fetch(new Request('https://internal/reading', {
      method: 'POST', body: JSON.stringify({ article, reader }),
    }));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    const data = await response.json();
    lastTotal = data.total;
    return data.active;
  };
  assert.equal(await pulse(a), 1);
  assert.equal(lastTotal, 1);
  assert.equal(await pulse(a), 1);
  assert.equal(lastTotal, 1, 'Reloads must not increase cumulative readers');
  assert.equal(await pulse(b), 2);
  assert.equal(lastTotal, 2);
  assert.equal(await pulse(b, 'substance-over-status'), 1);
  assert.equal(lastTotal, 1, 'Each essay has its own cumulative total');
  instance = new VisitorCounter({ storage }, {});
  assert.equal(await pulse(a), 2);
  assert.equal(lastTotal, 2, 'Cumulative readers survive object restarts');
  t.mock.timers.tick(40000);
  assert.equal(await pulse(a), 2);
  t.mock.timers.tick(25000);
  assert.equal(await pulse(a), 1);
  assert.equal(lastTotal, 2, 'Cumulative readers persist after live leases expire');
  assert.equal(storage.sql.exec('SELECT COUNT(*) AS total FROM active_readers').one().total, 1);
  assert.equal(instance.snapshot().total, 0, 'Presence must not change historical visitor totals');
  assert.equal(instance.snapshot().today, 0);
  storage.db.close();
});

test('Reading endpoint requires same-origin JSON and rejects bots and invalid identities', async () => {
  let writes = 0;
  const env = { VISITORS: { idFromName: value => value, get: () => ({ fetch: async request => {
    writes++;
    assert.equal(new URL(request.url).pathname, '/reading');
    return Response.json({ active: 1 });
  } }) } };
  const body = { article: 'what-counts-as-knowledge', reader: '00000000-0000-4000-8000-000000000001' };
  const call = (value = body, headers = {}, method = 'POST') => worker.fetch(new Request('https://soloprimus.com/api/reading', {
    method, headers: { Origin: 'https://soloprimus.com', 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0', ...headers },
    ...(method === 'POST' ? { body: typeof value === 'string' ? value : JSON.stringify(value) } : {}),
  }), env, {});
  assert.equal((await call()).status, 200);
  assert.equal((await call(body, { Origin: 'https://other.example' })).status, 403);
  assert.equal((await call(body, { 'Content-Type': 'text/plain' })).status, 403);
  assert.equal((await call(body, { 'User-Agent': 'Googlebot' })).status, 403);
  assert.equal((await call({ ...body, article: '../../other' })).status, 400);
  assert.equal((await call({ ...body, reader: 'invalid' })).status, 400);
  assert.equal((await call('a'.repeat(513))).status, 400);
  assert.equal((await call('{broken json')).status, 400);
  assert.equal((await call(body, {}, 'GET')).status, 405);
  assert.equal(writes, 1);
});

test('Homepage reader rankings expose only aggregates and never record reads or visits', async () => {
  const storage = sqliteStorage();
  const instance = new VisitorCounter({ storage }, {});
  const env = { VISITORS: { idFromName: value => value, get: () => ({ fetch: request => instance.fetch(request) }) } };
  const request = (method = 'GET') => worker.fetch(new Request('https://soloprimus.com/api/reading-totals', {
    method, headers: { 'CF-Connecting-IP': '198.51.100.99', Accept: 'text/html' },
  }), env, { waitUntil() { throw new Error('Ranking reads must not write visitor statistics'); } });
  assert.deepEqual((await (await request()).json()).articles, []);
  storage.sql.exec('INSERT INTO article_read_totals VALUES (?, ?)', 'what-counts-as-knowledge', 2);
  storage.sql.exec('INSERT INTO article_read_totals VALUES (?, ?)', 'substance-over-status', 5);
  storage.sql.exec('INSERT INTO article_read_totals VALUES (?, ?)', 'finding-your-way-out', 5);
  storage.sql.exec('INSERT INTO article_readers VALUES (?, ?)', 'finding-your-way-out', 'private-test-identity');
  const expected = [
    { article: 'finding-your-way-out', total: 5 },
    { article: 'substance-over-status', total: 5 },
    { article: 'what-counts-as-knowledge', total: 2 },
  ];
  for (let i = 0; i < 2; i++) {
    const response = await request();
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    const body = await response.json();
    assert.deepEqual(body.articles, expected);
    assert.ok(!JSON.stringify(body).includes('private-test-identity'));
  }
  assert.equal(instance.snapshot().total, 0);
  assert.equal(instance.snapshot().today, 0);
  assert.equal((await request('POST')).status, 405);
  const failure = await worker.fetch(new Request('https://soloprimus.com/api/reading-totals'), {}, {});
  assert.equal(failure.status, 503);
  storage.db.close();
});

test('Homepage language uses mainland IP, with stable deep links and uncached redirects', async () => {
  let assetCalls = 0;
  const env = { ASSETS: { fetch: async () => {
    assetCalls++;
    return new Response('page', { headers: { 'Content-Type': 'text/html', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' } });
  } } };
  const ctx = { waitUntil() { throw new Error('Redirect must not count as a visit'); } };
  async function request(path = '/', country = 'CN', headers = {}, method = 'GET', extra = {}) {
    const req = new Request('https://soloprimus.com' + path, { method, headers: { 'User-Agent': 'Mozilla/5.0', ...headers } });
    Object.defineProperty(req, 'cf', { value: { country, ...extra } });
    return worker.fetch(req, env, ctx);
  }
  const cn = await request('/?utm_source=test');
  assert.equal(cn.status, 302);
  assert.equal(cn.headers.get('Location'), 'https://soloprimus.com/zh/?utm_source=test');
  assert.equal(cn.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(assetCalls, 0);
  for (const country of ['US', 'GB', 'JP', 'HK', 'MO', 'TW', 'XX', null]) {
    const res = await request('/', country);
    assert.equal(res.status, 200, String(country));
    assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
    assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
  }
  const noGeo = await worker.fetch(new Request('https://soloprimus.com/'), env, ctx);
  assert.equal(noGeo.status, 200);
  assert.equal((await request('/', 'CN', {}, 'HEAD')).status, 302);
  for (const path of ['/zh/', '/essays/gpu-speed-cpu-shortage/', '/zh/essays/gpu-speed-cpu-shortage/', '/about/']) {
    for (const country of ['CN', 'US']) {
      const res = await request(path, country);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('Cache-Control'), 'public, max-age=3600');
    }
  }
  assert.equal((await request('/', 'CN', { 'CF-IPCountry': 'US' })).status, 302);
  assert.equal((await request('/', 'US', { 'CF-IPCountry': 'CN' })).status, 200);
  assert.equal((await request('/', 'CN', { 'User-Agent': 'Googlebot' })).status, 200);
  assert.equal((await request('/', 'CN', {}, 'GET', { botManagement: { verifiedBot: true } })).status, 200);
});

test('Manual language selection survives geographic defaults without a redirect loop', async () => {
  const env = { ASSETS: { fetch: async () => new Response('page', { headers: { 'Content-Type': 'text/html' } }) } };
  async function request(path, country, cookie = '') {
    const req = new Request('https://soloprimus.com' + path, { headers: { 'User-Agent': 'Mozilla/5.0', Cookie: cookie } });
    Object.defineProperty(req, 'cf', { value: { country } });
    return worker.fetch(req, env, { waitUntil() {} });
  }
  const en = await request('/?lang=en', 'CN', 'soloprimus-language=zh');
  assert.equal(en.status, 200);
  assert.match(en.headers.get('Set-Cookie'), /^soloprimus-language=en; Path=\/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax$/);
  assert.equal((await request('/', 'CN', 'theme=dark; soloprimus-language=en; test=1')).status, 200);
  const zh = await request('/zh/?lang=zh', 'US', 'soloprimus-language=en');
  assert.match(zh.headers.get('Set-Cookie'), /^soloprimus-language=zh;/);
  assert.equal(zh.headers.get('Cache-Control'), 'private, no-store');
  assert.equal((await request('/', 'US', 'soloprimus-language=zh')).headers.get('Location'), 'https://soloprimus.com/zh/');
  assert.equal((await request('/zh/', 'US', 'soloprimus-language=zh')).status, 200);
  const article = await request('/essays/gpu-speed-cpu-shortage/?lang=en', 'CN');
  assert.equal(article.status, 200);
  assert.match(article.headers.get('Set-Cookie'), /^soloprimus-language=en;/);
  assert.equal((await request('/?lang=invalid', 'CN', 'soloprimus-language=not-en')).status, 302);
  assert.equal((await request('/?lang=en', 'CN')).headers.get('Location'), null);
});

test('California calendar days honor midnight, summer/winter time and DST transitions', () => {
  for (const [timestamp, day] of [
    ['2026-01-04T07:59:59Z', '2026-01-03'],
    ['2026-01-04T08:00:00Z', '2026-01-04'],
    ['2026-03-08T07:59:59Z', '2026-03-07'],
    ['2026-03-08T08:00:00Z', '2026-03-08'],
    ['2026-03-09T06:59:59Z', '2026-03-08'],
    ['2026-03-09T07:00:00Z', '2026-03-09'],
    ['2026-10-04T06:59:59Z', '2026-10-03'],
    ['2026-10-04T07:00:00Z', '2026-10-04'],
    ['2026-10-04T16:00:00Z', '2026-10-04'],
    ['2026-11-01T06:59:59Z', '2026-10-31'],
    ['2026-11-01T07:00:00Z', '2026-11-01'],
    ['2026-11-01T08:30:00Z', '2026-11-01'],
    ['2026-11-01T09:30:00Z', '2026-11-01'],
    ['2026-11-02T07:59:59Z', '2026-11-01'],
    ['2026-11-02T08:00:00Z', '2026-11-02'],
  ]) assert.equal(calendarDay(new Date(timestamp)), day, timestamp);
});

test('Geographic quantization and city names', () => {
  assert.deepEqual(approximateLocation({ country: 'CN', latitude: '31.2304', longitude: '121.4737' }), { country: 'CN', city: '', region: '', lat: 32, lon: 122 });
  assert.deepEqual(approximateLocation({ country: 'CN', city: 'Shanghai', region: 'Shanghai', latitude: '31.2304', longitude: '121.4737' }), { country: 'CN', city: 'Shanghai', region: 'Shanghai', lat: 31.2, lon: 121.5 });
  assert.equal(approximateLocation({ country: 'US', city: ' New\u202eyork\n ', latitude: 40.7, longitude: -74 }).city, 'Newyork');
  for (const value of [{}, { country: 'XX', latitude: 31, longitude: 120 }, { country: 'US', latitude: '', longitude: '' }, { country: 'US', latitude: 'NaN', longitude: 3 }, { country: 'US', latitude: 91, longitude: 2 }]) assert.equal(approximateLocation(value), null);
});

test('City upgrade keeps existing counts and keys, enriches returning visitors only once', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-04T12:00:00Z') });
  const storage = sqliteStorage();
  let instance = new VisitorCounter({ storage }, {});
  await visit(instance, '198.51.100.20', { country: 'CN', lat: 32, lon: 122 });
  const salt = storage.sql.exec("SELECT value FROM metadata WHERE key = 'salt'").one().value;
  const start = instance.snapshot().startedAt;
  // Model storage written before city support was introduced.
  storage.sql.exec('DROP TABLE city_visitors');
  storage.sql.exec('DROP TABLE city_locations');
  instance = new VisitorCounter({ storage }, {});
  assert.equal(instance.snapshot().locations[0].city, undefined);
  const shanghai = approximateLocation({ country: 'CN', city: 'Shanghai', region: 'Shanghai', latitude: 31.2304, longitude: 121.4737 });
  const beijing = approximateLocation({ country: 'CN', city: 'Beijing', region: 'Beijing', latitude: 39.9042, longitude: 116.4074 });
  await Promise.all(Array.from({ length: 10 }, () => visit(instance, '198.51.100.20', shanghai)));
  assert.equal(instance.snapshot().today, 1);
  assert.equal(instance.snapshot().total, 1);
  assert.equal(instance.snapshot().locations[0].city, 'Shanghai');
  assert.equal(instance.snapshot().locations[0].visitors, 1);
  await visit(instance, '198.51.100.21', shanghai);
  await visit(instance, '198.51.100.22', beijing);
  let snapshot = instance.snapshot();
  assert.equal(snapshot.total, 3);
  assert.equal(snapshot.locations.length, 2);
  assert.equal(snapshot.locations.find(item => item.city === 'Shanghai').visitors, 2);
  assert.equal(snapshot.countries[0].visitors, 3);
  assert.equal(snapshot.startedAt, start);
  assert.equal(storage.sql.exec("SELECT value FROM metadata WHERE key = 'salt'").one().value, salt);
  instance = new VisitorCounter({ storage }, {});
  await visit(instance, '198.51.100.20', beijing);
  assert.equal(instance.snapshot().total, 3);
  assert.equal(instance.snapshot().locations.find(item => item.city === 'Beijing').visitors, 1);
  t.mock.timers.setTime(new Date('2026-10-25T04:00:00Z').getTime());
  await visit(instance, '198.51.100.20', beijing);
  assert.equal(instance.snapshot().today, 1);
  assert.equal(instance.snapshot().total, 3);
  assert.equal(storage.sql.exec('SELECT COUNT(*) AS n FROM city_visitors').one().n, 1);
  assert.equal(storage.sql.exec('SELECT COUNT(*) AS n FROM city_locations').one().n, 1);
  storage.db.close();
});

test('Unique visitors persist through refreshes, concurrency, day changes and object restarts', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-04T12:00:00Z') });
  const storage = sqliteStorage();
  let counter = new VisitorCounter({ storage }, {});
  assert.equal(counter.snapshot().total, 0);
  await Promise.all(Array.from({ length: 20 }, () => visit(counter, '198.51.100.1')));
  await visit(counter, '198.51.100.2', { country: 'US', lat: 40, lon: -74 });
  let snapshot = counter.snapshot();
  assert.equal(snapshot.today, 2);
  assert.equal(snapshot.total, 2);
  assert.equal(snapshot.locations.length, 2);
  assert.equal(snapshot.countries.reduce((sum, item) => sum + item.visitors, 0), 2);
  assert(!JSON.stringify(snapshot).includes('198.51.100'));
  assert(!JSON.stringify(storage.sql.exec('SELECT * FROM visitors').toArray()).includes('198.51.100'));
  assert.deepEqual(Object.keys(storage.sql.exec('SELECT * FROM visitors').toArray()[0]), ['visitor_hash']);
  t.mock.timers.setTime(new Date('2026-10-04T16:00:00Z').getTime());
  assert.equal(counter.snapshot().today, 2, 'Beijing midnight must no longer reset the reporting day');
  assert.equal(counter.snapshot().timeZone, 'America/Los_Angeles');
  t.mock.timers.setTime(new Date('2026-10-05T06:59:59Z').getTime());
  await visit(counter, '198.51.100.1');
  assert.equal(counter.snapshot().today, 2);
  t.mock.timers.setTime(new Date('2026-10-05T07:00:00Z').getTime());
  assert.equal(counter.snapshot().today, 0);
  await visit(counter, '198.51.100.1');
  await visit(counter, '198.51.100.3', null);
  snapshot = counter.snapshot();
  assert.equal(snapshot.today, 2);
  assert.equal(snapshot.total, 3);
  assert.equal(snapshot.locations.reduce((sum, item) => sum + item.visitors, 0), 1);
  const start = snapshot.startedAt;
  counter = new VisitorCounter({ storage }, {});
  await visit(counter, '198.51.100.1');
  assert.equal(counter.snapshot().total, 3);
  assert.equal(counter.snapshot().today, 2);
  assert.equal(counter.snapshot().startedAt, start);
  t.mock.timers.setTime(new Date('2026-10-25T04:00:00Z').getTime());
  await visit(counter, '198.51.100.1');
  assert.equal(counter.snapshot().total, 3);
  assert.equal(counter.snapshot().today, 1);
  assert.equal(storage.sql.exec("SELECT COUNT(*) AS n FROM daily_visitors WHERE day < '2026-10-11'").one().n, 0);
  storage.db.close();
});

test('Collecting the first city retains legacy geography for other countries', async () => {
  const storage = sqliteStorage();
  let instance = new VisitorCounter({ storage }, {});
  await visit(instance, '198.51.100.30', { country: 'CN', lat: 32, lon: 122 });
  await visit(instance, '198.51.100.31', { country: 'US', lat: 40, lon: -78 });
  storage.sql.exec('DROP TABLE city_visitors');
  storage.sql.exec('DROP TABLE city_locations');
  instance = new VisitorCounter({ storage }, {});
  await visit(instance, '198.51.100.30', approximateLocation({ country: 'CN', city: 'Shanghai', latitude: 31.2304, longitude: 121.4737 }));
  const snapshot = instance.snapshot();
  assert.equal(snapshot.today, 2);
  assert.equal(snapshot.total, 2);
  assert.equal(snapshot.locations.length, 2);
  assert.equal(snapshot.locations.find(item => item.country === 'CN').city, 'Shanghai');
  assert.equal(snapshot.locations.find(item => item.country === 'US').city, undefined);
  storage.db.close();
});

test('Every current-day city and legacy country remains available beyond 24 locations', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-05T12:00:00Z') });
  const storage = sqliteStorage();
  let instance = new VisitorCounter({ storage }, {});
  const legacyCountries = ['CN', 'JP', 'GB', 'DE', 'FR'];
  for (let i = 0; i < legacyCountries.length; i++) {
    await visit(instance, `198.51.100.${i + 1}`, { country: legacyCountries[i], lat: 30, lon: i * 10 });
  }
  storage.sql.exec('DROP TABLE city_visitors');
  storage.sql.exec('DROP TABLE city_locations');
  instance = new VisitorCounter({ storage }, {});
  for (let i = 0; i < 40; i++) {
    await visit(instance, `203.0.113.${i + 1}`, { country: 'US', city: `Test City ${i}`, region: 'Test Region', lat: 30, lon: i });
  }
  await visit(instance, '203.0.113.200', { country: 'US', city: 'Test City 39', region: 'Test Region', lat: 30, lon: 39 });
  const snapshot = instance.snapshot();
  assert.equal(snapshot.today, 46);
  assert.equal(snapshot.total, 46);
  assert.equal(snapshot.locations.length, 45);
  assert.equal(snapshot.locations.filter(item => item.city).length, 40);
  assert.equal(snapshot.locations[0].city, 'Test City 39');
  assert.equal(snapshot.locations[0].visitors, 2);
  for (const country of legacyCountries) assert(snapshot.locations.some(item => item.country === country && !('city' in item)));
  assert.equal(new Set(snapshot.locations.filter(item => item.city).map(item => item.city)).size, 40);
  t.mock.timers.setTime(new Date('2026-10-06T07:00:00Z').getTime());
  assert.equal(instance.snapshot().locations.length, 0, 'Locations follow the current California day');
  assert.equal(instance.snapshot().total, 46);
  storage.db.close();
});

test('Only real document requests count; statistics, feeds, bots and missing pages do not', async () => {
  const storage = sqliteStorage();
  const instance = new VisitorCounter({ storage }, {});
  const pending = [];
  let status = 200;
  const env = {
    VISITORS: { idFromName: value => value, get: () => ({ fetch: request => instance.fetch(request) }) },
    ASSETS: { fetch: async request => new Response('page', { status, headers: { 'Content-Type': new URL(request.url).pathname.endsWith('.xml') ? 'application/rss+xml' : 'text/html' } }) },
  };
  const ctx = { waitUntil: task => pending.push(task) };
  async function request(path, ip, headers = {}, method = 'GET') {
    return worker.fetch(new Request('https://soloprimus.com' + path, { method, headers: { 'CF-Connecting-IP': ip, 'Accept': 'text/html', 'User-Agent': 'Mozilla/5.0 browser', ...headers } }), env, ctx);
  }
  await request('/', '203.0.113.1');
  await request('/zh/', '203.0.113.1');
  await request('/about/', '203.0.113.2');
  await request('/feed.xml', '203.0.113.3');
  await request('/', '203.0.113.4', { 'User-Agent': 'Googlebot' });
  await request('/', '203.0.113.5', { 'Sec-Fetch-Dest': 'iframe' });
  await request('/', '203.0.113.6', {}, 'HEAD');
  status = 404;
  await request('/missing', '203.0.113.7');
  await Promise.all(pending);
  assert.equal(instance.snapshot().today, 2);
  assert.equal(instance.snapshot().total, 2);
  const stats = await request('/api/visitors', '203.0.113.8');
  assert.equal((await stats.json()).total, 2);
  assert.equal(stats.headers.get('Cache-Control'), 'no-store');
  assert.equal((await request('/api/visitors', '203.0.113.8', {}, 'POST')).status, 405);
  assert.equal((await request('/api/missing', '203.0.113.8')).status, 404);
  const unavailable = await worker.fetch(new Request('https://soloprimus.com/api/visitors'), {}, ctx);
  assert.equal(unavailable.status, 503);
  storage.db.close();
});

test('Bilingual essays enforce language-matched figures and valid local image assets', () => {
  const rootUrl = new URL('../', import.meta.url);
  const essaysDir = new URL('../content/essays/', import.meta.url);
  const files = readdirSync(essaysDir).filter(f => f.endsWith('.md')).sort();
  const bySlug = new Map();
  const hasTag = (src, tag) => new RegExp(`(?:^|[-_])${tag}(?:[-_]|$)`, 'i').test(src.split('/').pop().replace(/\.[^.]+$/, ''));
  const imgPattern = /^!\[([^\]]*)\]\((\/assets\/images\/essays\/[a-zA-Z0-9_./-]+\.(?:png|jpe?g|webp|svg))\)$/gm;

  for (const file of files) {
    const match = file.match(/^([a-z0-9-]+)\.(en|zh)\.md$/);
    assert.ok(match, `Unexpected essay filename: ${file}`);
    const [, slug, lang] = match;
    const text = readFileSync(new URL(file, essaysDir), 'utf8');
    const imgs = [...text.matchAll(imgPattern)].map(m => ({ alt: m[1].trim(), src: m[2] }));
    for (const { alt, src } of imgs) {
      assert.ok(existsSync(new URL(src.slice(1), rootUrl)), `${file}: missing image ${src}`);
      assert.ok(!hasTag(src, lang === 'en' ? 'zh' : 'en'), `${file}: wrong language image ${src}`);
      if (lang === 'zh') assert.ok(!/^配图\s*\d*$/.test(alt), `${file}: generic placeholder caption "${alt}"`);
    }
    if (!bySlug.has(slug)) bySlug.set(slug, { en: [], zh: [] });
    bySlug.get(slug)[lang] = imgs.map(i => i.src);
  }

  for (const [slug, pair] of bySlug) {
    const zhSet = new Set(pair.zh);
    for (const src of pair.en) {
      if (zhSet.has(src) && /\.(png|svg|webp)$/i.test(src)) {
        assert.ok(hasTag(src, 'neutral'), `${slug}: EN and ZH essays must not share chart/diagram ${src}`);
      }
    }
  }
});
