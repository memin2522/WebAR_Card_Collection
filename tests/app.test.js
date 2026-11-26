import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CARDS } from '../js/config/cards.js';
import { buildTargetConfigs, validateCards } from '../js/ar/target-config.js';
import { nextModelIndex } from '../js/lib/model-cycle.js';
import { formatRemaining, parseTarget } from '../js/lib/countdown.js';
import { createCollection } from '../js/lib/collection.js';
import {
  createAnalytics, detectBrowser, detectSystem, deviceDetails, sessionMarks, storedId,
} from '../js/lib/analytics.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const onDisk = (path) => existsSync(join(root, path));

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}
const brokenStorage = {
  getItem() { throw new Error('blocked'); },
  setItem() { throw new Error('blocked'); },
};

describe('card configuration', () => {
  test('is valid', () => {
    assert.deepEqual(validateCards(CARDS), []);
  });

  test('every image and model exists', () => {
    for (const card of CARDS) {
      assert.ok(onDisk(card.image), card.image);
      assert.ok(onDisk(card.model), card.model);
    }
    assert.ok(onDisk('assets/targets/targets.mind'));
  });

  test('target indexes are consecutive and match the source images', () => {
    const indexes = CARDS.map((card) => card.targetIndex).filter((i) => i !== null).sort((a, b) => a - b);
    assert.deepEqual(indexes, indexes.map((_, i) => i));
    indexes.forEach((i) => assert.ok(onDisk(`assets/targets/source/carta-${String(i + 1).padStart(2, '0')}.png`)));
  });

  test('builds the AR targets and skips cards without target', () => {
    const cards = [
      ...CARDS.slice(0, 2),
      { id: 'solo-album', title: 'Solo álbum', image: 'x.webp', targetIndex: null },
    ];
    const targets = buildTargetConfigs(cards);
    assert.equal(targets.length, 2);
    assert.deepEqual(targets[0].models, [CARDS[0].model]);
    assert.equal(targets[0].skeletonPath, CARDS[0].model);
    assert.equal(targets[0].cardId, CARDS[0].id);
    assert.equal(targets[1].targetIndex, 1);
  });

  test('reports duplicated and missing fields', () => {
    const problems = validateCards([
      { id: 'a', title: 'A', image: 'a.webp', targetIndex: 0, model: 'a.glb', scale: 1 },
      { id: 'a', title: '', image: 'b.webp', targetIndex: 0, model: '', scale: 0 },
    ]);
    assert.deepEqual(problems, [
      'a: id repetido', 'a: falta title', 'a: targetIndex repetido', 'a: falta model', 'a: scale debe ser mayor que 0',
    ]);
  });
});

describe('capture button cycle', () => {
  test('one model: shown, hidden, shown again', () => {
    assert.equal(nextModelIndex(0, 1), -1);
    assert.equal(nextModelIndex(-1, 1), 0);
  });

  test('several models', () => {
    assert.equal(nextModelIndex(0, 3), 1);
    assert.equal(nextModelIndex(2, 3), -1);
  });
});

describe('countdown', () => {
  test('formats days, hours, minutes and seconds', () => {
    assert.equal(formatRemaining(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000), '2d 03:04:05');
    assert.equal(formatRemaining(59 * 1000), '00:00:59');
  });

  test('returns null when the date has passed', () => {
    assert.equal(formatRemaining(0), null);
    assert.equal(formatRemaining(-1000), null);
  });

  test('parses the configured date', () => {
    assert.equal(parseTarget(''), null);
    assert.equal(parseTarget('no es una fecha'), null);
    assert.equal(parseTarget('2026-12-31T12:00:00-05:00'), Date.UTC(2026, 11, 31, 17));
  });
});

describe('collection', () => {
  test('unlocks each known card only once', () => {
    const c = createCollection({ storage: memoryStorage(), prefix: 'p', ids: ['a', 'b'] });
    assert.equal(c.unlock('a'), true);
    assert.equal(c.unlock('a'), false);
    assert.equal(c.unlock('desconocida'), false);
    assert.deepEqual(c.unlocked(), ['a']);
    assert.ok(c.isUnlocked('a') && !c.isUnlocked('b'));
  });

  test('remembers the revealed cards and resets', () => {
    const storage = memoryStorage();
    const c = createCollection({ storage, prefix: 'p', ids: ['a'] });
    c.unlock('a');
    c.markSeen('a');
    assert.equal(createCollection({ storage, prefix: 'p', ids: ['a'] }).wasSeen('a'), true);
    c.reset();
    assert.deepEqual(c.unlocked(), []);
    assert.equal(c.wasSeen('a'), false);
  });

  test('works in memory when storage is blocked', () => {
    const c = createCollection({ storage: brokenStorage, prefix: 'p', ids: ['a'] });
    assert.equal(c.unlock('a'), true);
    assert.deepEqual(c.unlocked(), ['a']);
  });
});

describe('analytics', () => {
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
  const android = 'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
  const ipad = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15';
  const windows = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36 Edg/126.0';

  test('detects the system and the device type', () => {
    assert.deepEqual(detectSystem(iphone), { so: 'iOS', so_version: '17.5', tipo: 'celular' });
    assert.deepEqual(detectSystem(ipad, { maxTouchPoints: 5 }), { so: 'iOS', so_version: '17.4', tipo: 'tablet' });
    assert.deepEqual(detectSystem(android), { so: 'Android', so_version: '14', tipo: 'celular' });
    assert.deepEqual(detectSystem(windows), { so: 'Windows', so_version: '', tipo: 'computador' });
  });

  test('detects the browser', () => {
    assert.equal(detectBrowser(iphone), 'Safari');
    assert.equal(detectBrowser(android), 'Chrome');
    assert.equal(detectBrowser(windows), 'Edge');
    assert.equal(detectBrowser(`${android} Instagram 300.0`), 'Instagram');
  });

  test('asks Android for the real version and model', async () => {
    const info = await deviceDetails({
      userAgent: android,
      maxTouchPoints: 5,
      userAgentData: {
        platform: 'Android',
        getHighEntropyValues: async () => ({ platformVersion: '15.0.0', model: 'Pixel 9' }),
      },
    });
    assert.equal(info.so_version, '15');
    assert.equal(info.modelo, 'Pixel 9');
    assert.equal(info.navegador, 'Chrome');
  });

  test('sends nothing when the URL is empty', async () => {
    const calls = [];
    const track = createAnalytics({
      url: '', project: 'p', page: 'index.html', deviceId: 'd', sessionId: 's',
      details: Promise.resolve({}), sent: new Set(), fetchFn: (...a) => calls.push(a),
    });
    assert.equal(await track('visita', 'visita'), false);
    assert.equal(calls.length, 0);
  });

  test('posts each event once per session', async () => {
    const calls = [];
    const track = createAnalytics({
      url: 'https://example.invalid/exec', project: 'card-collection', page: 'scanner.html',
      deviceId: 'dev-1', sessionId: 'ses-1', details: Promise.resolve({ so: 'iOS' }),
      sent: sessionMarks(memoryStorage(), 'k'),
      fetchFn: async (url, options) => { calls.push({ url, options }); },
    });
    assert.equal(await track('carta_detectada', 'carta:carta-01', 'carta-01'), true);
    assert.equal(await track('carta_detectada', 'carta:carta-01', 'carta-01'), false);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].options.method, 'POST');
    assert.equal(calls[0].options.mode, 'no-cors');
    assert.deepEqual(JSON.parse(calls[0].options.body), {
      so: 'iOS', proyecto: 'card-collection', evento: 'carta_detectada', carta: 'carta-01',
      pagina: 'scanner.html', dispositivo_id: 'dev-1', sesion_id: 'ses-1',
    });
  });

  test('network errors do not break the page', async () => {
    const track = createAnalytics({
      url: 'https://example.invalid/exec', project: 'p', page: 'index.html', deviceId: 'd', sessionId: 's',
      details: Promise.resolve({}), sent: new Set(), fetchFn: () => Promise.reject(new Error('offline')),
    });
    assert.equal(await track('visita', 'visita'), false);
  });

  test('keeps the ids and falls back to memory', () => {
    const storage = memoryStorage();
    let n = 0;
    const newId = () => `id-${++n}`;
    assert.equal(storedId(storage, 'k', {}, newId), 'id-1');
    assert.equal(storedId(storage, 'k', {}, newId), 'id-1');
    const memory = {};
    assert.equal(storedId(brokenStorage, 'k', memory, newId), 'id-2');
    assert.equal(storedId(brokenStorage, 'k', memory, newId), 'id-2');
  });
});

describe('pages and deployment', () => {
  test('local files referenced by the pages exist', () => {
    for (const page of ['index.html', 'cards.html', 'scanner.html']) {
      const html = readFileSync(join(root, page), 'utf8');
      const refs = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]);
      assert.ok(refs.length > 0);
      refs.forEach((ref) => assert.ok(onDisk(ref), `${page}: ${ref}`));
    }
  });

  test('docker/env.sh writes the runtime settings, escaped', () => {
    const out = join(mkdtempSync(join(tmpdir(), 'env-')), 'env.js');
    execFileSync('sh', [join(root, 'docker/env.sh')], {
      env: {
        PATH: process.env.PATH, APP_ENV_FILE: out,
        ANALYTICS_URL: "https://example.invalid/exec?a='b'", COUNTDOWN_DATE: '2026-12-31T12:00:00-05:00',
      },
    });
    const window = {};
    new Function('window', readFileSync(out, 'utf8'))(window);
    assert.deepEqual(window.APP_ENV, {
      ANALYTICS_URL: "https://example.invalid/exec?a='b'",
      ANALYTICS_PROJECT: 'card-collection',
      COUNTDOWN_DATE: '2026-12-31T12:00:00-05:00',
    });
  });
});
