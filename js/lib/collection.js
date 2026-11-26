/*
 * Card collection kept in the browser: which cards were unlocked by scanning
 * them and which ones were already revealed on the cards page. If storage is
 * blocked, the data lives in memory while the page is open.
 */
export function createListStore(storage, key) {
  let memory = [];
  return {
    read() {
      try {
        const data = JSON.parse(storage.getItem(key));
        return Array.isArray(data) ? data : memory;
      } catch (error) {
        return memory;
      }
    },
    write(list) {
      memory = list;
      try {
        storage.setItem(key, JSON.stringify(list));
      } catch (error) {
        /* no storage: kept in memory */
      }
    },
  };
}

export function createCollection({ storage, prefix, ids }) {
  const unlocked = createListStore(storage, `${prefix}:cards`);
  const seen = createListStore(storage, `${prefix}:cards-seen`);

  return {
    ids: [...ids],
    exists: (id) => ids.includes(id),
    unlocked: () => unlocked.read(),
    isUnlocked: (id) => unlocked.read().includes(id),
    // Returns true when the card was new
    unlock(id) {
      const list = unlocked.read();
      if (!id || !ids.includes(id) || list.includes(id)) return false;
      unlocked.write([...list, id]);
      return true;
    },
    wasSeen: (id) => seen.read().includes(id),
    markSeen(id) {
      const list = seen.read();
      if (!list.includes(id)) seen.write([...list, id]);
    },
    reset() {
      unlocked.write([]);
      seen.write([]);
    },
  };
}
