import assert from 'node:assert/strict';
import { createQueue } from '../src/media/queue.js';

const items = Array.from({ length: 12 }, (_, i) => ({ id: String(i) }));
const unique = list => new Set(list.map(item => item.id)).size;
for (let run = 0; run < 500; run++) {
  const queue = createQueue(items);
  const played = Array.from({ length: 24 }, () => queue.next());
  assert.equal(unique(played.slice(0, 12)), 12, 'plays everything once');
  assert.equal(unique(played.slice(12)), 12, 'reshuffles and plays everything again');
  assert.notEqual(played[11], played[12], 'does not repeat across a reshuffle');
}

const queue = createQueue(items);
assert.equal(queue.hasPrevious, false);
const [first, second] = [queue.next(), queue.next()];
assert.equal(queue.previous(), first);
assert.equal(queue.next(), second);
const chosen = queue.upcoming[4];
const skipped = queue.upcoming.slice(0, 4);
assert.equal(queue.select(chosen.id), chosen);
assert.deepEqual(queue.upcoming.slice(0, 4), skipped, 'skipped videos stay queued');
const before = new Set(queue.upcoming);
queue.shuffle();
assert.deepEqual(new Set(queue.upcoming), before);
assert.equal(queue.current, chosen);
queue.discardCurrent();
for (let i = 0; i < 40; i++) assert.notEqual(queue.next(), chosen, 'unavailable videos stay out');

const visit = createQueue(items);
for (let i = 0; i < 3; i++) visit.next();
const saved = JSON.parse(JSON.stringify(visit.save()));
const returned = createQueue(items.filter(item => item !== visit.upcoming[0]));
assert.ok(returned.restore(saved));
assert.equal(returned.current, visit.current);
assert.ok(returned.hasPrevious);
assert.deepEqual(returned.upcoming, visit.upcoming.slice(1), 'keeps order without removed videos');
assert.equal(createQueue(items).restore(null), false);
assert.equal(createQueue(items).restore({ current: 'gone' }), false);

const single = createQueue(items.slice(0, 1));
assert.equal(single.next(), items[0]);
assert.equal(single.next(), items[0]);
assert.equal(single.discardCurrent(), null);
assert.equal(createQueue([]).next(), null);
console.log('Queue checks passed.');
