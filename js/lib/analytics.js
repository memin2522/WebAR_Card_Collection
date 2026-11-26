/*
 * Anonymous usage events (visit, AR started, card detected) sent to a Google
 * Apps Script web app that writes them to a spreadsheet (apps-script/Code.gs).
 * Each event is sent at most once per browser session.
 */

export function makeId(cryptoObj = globalThis.crypto) {
  return cryptoObj && cryptoObj.randomUUID
    ? cryptoObj.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// Returns the id saved under `key`, creating it the first time.
export function storedId(storage, key, memory = {}, newId = makeId) {
  try {
    let id = storage.getItem(key);
    if (!id) {
      id = newId();
      storage.setItem(key, id);
    }
    return id;
  } catch (error) {
    memory[key] = memory[key] || newId();
    return memory[key];
  }
}

export function detectSystem(ua, { maxTouchPoints = 0, platform = '' } = {}) {
  const ipadAsMac = /Macintosh/.test(ua) && maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || ipadAsMac) {
    const version = ua.match(/Version\/(\d+)\.(\d+)/) || ua.match(/OS (\d+)_(\d+)/);
    return {
      so: 'iOS',
      so_version: version ? `${version[1]}.${version[2]}` : '',
      tipo: /iPhone|iPod/.test(ua) ? 'celular' : 'tablet',
    };
  }
  if (/Android/.test(ua) || platform === 'Android') {
    const version = ua.match(/Android (\d+)/);
    return {
      so: 'Android',
      so_version: version ? version[1] : '',
      tipo: /Mobile/.test(ua) ? 'celular' : 'tablet',
    };
  }
  const desktop = [['Windows', /Windows/], ['ChromeOS', /CrOS/], ['macOS', /Macintosh/], ['Linux', /Linux/]];
  const found = desktop.find(([, pattern]) => pattern.test(ua));
  return { so: found ? found[0] : 'Otro', so_version: '', tipo: 'computador' };
}

export function detectBrowser(ua) {
  const list = [
    ['Samsung Internet', /SamsungBrowser/],
    ['Edge', /Edg(A|iOS)?\//],
    ['Opera', /OPR\/|OPiOS|OPT\//],
    ['Instagram', /Instagram/],
    ['Facebook', /FBAN|FBAV/],
    ['Chrome', /CriOS/],
    ['Firefox', /FxiOS|Firefox\//],
    ['Chrome', /Chrome\//],
    ['Safari', /Safari\//],
  ];
  const found = list.find(([, pattern]) => pattern.test(ua));
  return found ? found[0] : 'Otro';
}

// Device details; on Android asks the browser for the real version and model.
export function deviceDetails(nav) {
  const ua = nav.userAgent || '';
  const hints = nav.userAgentData;
  const info = {
    ...detectSystem(ua, { maxTouchPoints: nav.maxTouchPoints, platform: hints ? hints.platform : '' }),
    navegador: detectBrowser(ua),
    modelo: '',
    user_agent: ua,
  };
  if (info.so !== 'Android' || !hints || !hints.getHighEntropyValues) return Promise.resolve(info);
  return hints
    .getHighEntropyValues(['platformVersion', 'model'])
    .then((values) => ({
      ...info,
      so_version: values.platformVersion ? values.platformVersion.split('.')[0] : info.so_version,
      modelo: values.model || '',
    }))
    .catch(() => info);
}

export function createAnalytics({ url, project, page, deviceId, sessionId, details, sent, fetchFn }) {
  return function track(event, mark, card = '') {
    if (!url || sent.has(mark)) return Promise.resolve(false);
    sent.add(mark);
    return details.then((info) =>
      fetchFn(url, {
        method: 'POST',
        // Apps Script does not answer CORS preflights: send a simple request.
        mode: 'no-cors',
        body: JSON.stringify({
          ...info,
          proyecto: project,
          evento: event,
          carta: card,
          pagina: page,
          dispositivo_id: deviceId,
          sesion_id: sessionId,
        }),
      })
        .then(() => true)
        .catch(() => false)
    );
  };
}

// Set of marks already sent in this session, kept in sessionStorage.
export function sessionMarks(storage, key) {
  const memory = new Set();
  const read = () => {
    try {
      const list = JSON.parse(storage.getItem(key));
      return new Set(Array.isArray(list) ? list : []);
    } catch (error) {
      return memory;
    }
  };
  return {
    has: (mark) => read().has(mark) || memory.has(mark),
    add(mark) {
      memory.add(mark);
      try {
        storage.setItem(key, JSON.stringify([...read(), mark]));
      } catch (error) {
        /* kept in memory */
      }
    },
  };
}
