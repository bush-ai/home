// Play order for continuous playback. Knows nothing about players or the page.
function shuffled(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createQueue(items, random = Math.random) {
  let available = [...items];
  let past = [];
  let upcoming = shuffled(available, random);
  let current = null;

  // Every video plays once before any repeats.
  const refill = () => {
    if (upcoming.length) return;
    upcoming = shuffled(available, random);
    if (upcoming.length > 1 && upcoming[0] === current) upcoming.push(upcoming.shift());
  };
  const advance = () => {
    refill();
    if (current) past.push(current);
    current = upcoming.shift() || null;
    refill(); // Keeps the visible list filled when the last video starts.
    return current;
  };

  return {
    get current() { return current; },
    get upcoming() { return [...upcoming]; },
    get hasPrevious() { return past.length > 0; },
    next: advance,
    previous() {
      if (!past.length) return current;
      const target = past.pop();
      upcoming = [current, ...upcoming.filter(item => item !== target && item !== current)];
      current = target;
      return current;
    },
    // Videos ahead of the chosen one stay in the queue.
    select(id) {
      const target = upcoming.find(item => item.id === id);
      if (!target) return current;
      upcoming = [target, ...upcoming.filter(item => item !== target)];
      return advance();
    },
    // Moves the first match to the front, for a video that has to start the queue.
    prefer(test) {
      const target = upcoming.find(test);
      if (target) upcoming = [target, ...upcoming.filter(item => item !== target)];
    },
    shuffle() { upcoming = shuffled(upcoming, random); },
    // Video IDs only, so a page can keep its place. Videos no longer in the library are ignored.
    save: () => ({ current: current?.id, past: past.map(item => item.id), upcoming: upcoming.map(item => item.id) }),
    restore(saved) {
      const byId = new Map(available.map(item => [item.id, item]));
      const find = ids => (Array.isArray(ids) ? ids : []).map(id => byId.get(id)).filter(Boolean);
      const target = byId.get(saved?.current);
      if (!target) return false;
      current = target;
      past = find(saved.past);
      upcoming = find(saved.upcoming);
      refill();
      return true;
    },
    // Drops an unavailable video for this visit and moves on.
    discardCurrent() {
      const bad = current;
      const keep = item => item !== bad;
      available = available.filter(keep);
      past = past.filter(keep);
      upcoming = upcoming.filter(keep);
      current = null;
      return advance();
    },
  };
}
