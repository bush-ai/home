import { data, event, player, seasonForResult } from './data.js';

// The tournaments whose player stats are tracked. Explicit IDs keep different games and formats apart.
export const cups = ['mw4-na-cup-1', 'mw4-na-cup-2', 'mw4-na-cup-3', 'mw4-na-cup-4'];
export const invitational = 'bush-5k-cup-2026';
export const trackedEvents = [...cups, invitational];
export const eventLabels = { 'mw4-na-cup-1': 'Cup 1', 'mw4-na-cup-2': 'Cup 2', 'mw4-na-cup-3': 'Cup 3', 'mw4-na-cup-4': 'Cup 4', 'bush-5k-cup-2026': 'Bush $5K' };

const members = data.rosters.filter(roster => roster.state === 'current').flatMap(roster => roster.members);
/** Current players, in roster order. */
export const lineup = [...new Set(members.filter(member => member.role === 'player').map(member => member.playerId))]
  .map(id => player(id)).filter(Boolean);

/** One row per confirmed map. Several sources can each supply some of a map's numbers. */
export function mergeStats(matches) {
  const merged = new Map();
  for (const match of matches) for (const row of match.statRows) {
    if (row.status !== 'confirmed' || !row.mapId) continue;
    const key = JSON.stringify([match.playerId, match.matchId, row.mapId]);
    if (!merged.has(key)) {
      const map = match.maps.find(map => map.id === row.mapId);
      merged.set(key, { mapId: row.mapId, name: map?.name, mode: map?.mode, metrics: {} });
    }
    const { metrics } = merged.get(key);
    for (const [metric, value] of Object.entries(row.metrics)) if (value != null && metrics[metric] == null) metrics[metric] = value;
  }
  return [...merged.values()];
}

const has = (...keys) => row => keys.every(key => row.metrics[key] != null);
const sum = (rows, key) => rows.reduce((total, row) => total + row.metrics[key], 0);
/** The rounded average of a metric, and how many maps it covers. */
export function average(rows, key) {
  const known = rows.filter(has(key));
  return [known.length ? Math.round(sum(known, key) / known.length) : null, known.length];
}

/** A player's tracked cup performance. Missing numbers are null, never zero. */
export function performance(id) {
  const matches = data.playerMatches.filter(match => match.playerId === id && cups.includes(match.eventId));
  const rows = mergeStats(matches);
  const both = rows.filter(has('kills', 'deaths'));
  const deaths = sum(both, 'deaths');
  const [kills, killsN] = average(rows, 'kills');
  const [damage, damageN] = average(rows, 'damage');
  return {
    matches: matches.length,
    withStats: matches.filter(match => match.statRows.some(row => row.status === 'confirmed')).length,
    maps: rows.length,
    kd: deaths ? (sum(both, 'kills') / deaths).toFixed(2) : null,
    kdN: both.length,
    kills, killsN, damage, damageN,
  };
}

export const resultDate = result => result.playedOn || event(result.eventId)?.startDate || '';
export const latestResult = data.results.filter(result => result.score && resultDate(result))
  .sort((a, b) => resultDate(b).localeCompare(resultDate(a)))[0];
export const isWin = result => result.outcome.endsWith('win');
export const isLoss = result => result.outcome.endsWith('loss');
export const record = results => ({ wins: results.filter(isWin).length, losses: results.filter(isLoss).length });

/** Bush's record at each event this season, newest first. */
export function seasonRecords() {
  const current = data.results.filter(result => seasonForResult(result).includes('current season'));
  return [...new Set(current.map(result => result.eventId))].map(id => event(id)).filter(Boolean)
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
    .map(item => ({ event: item, ...record(current.filter(result => result.eventId === item.id)) }));
}

/** Scheduled events that have not ended and that Bush has not ruled out. */
export function upcomingEvents() {
  const today = new Date().toISOString().slice(0, 10);
  return data.events
    .filter(item => item.state === 'scheduled' && item.startDate && (item.endDate || item.startDate) >= today && item.bushParticipation !== 'not-entered')
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

const format = (date, options) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(date));
export const dayLabel = date => format(date, { month: 'short', day: 'numeric' });
/** "Jan 4–5", or "Jan 30–Feb 1". */
export function dateRange({ startDate, endDate }) {
  if (!endDate || endDate === startDate) return dayLabel(startDate);
  const sameMonth = startDate.slice(0, 7) === endDate.slice(0, 7);
  return `${dayLabel(startDate)}–${sameMonth ? format(endDate, { day: 'numeric' }) : dayLabel(endDate)}`;
}
/** Event names without the part every event shares, for tight spaces. */
export const shortTitle = title => title.replace(/^MW4 (NA )?/, '').replace(/ Invitational$/, '');
export const participation = item => ({ confirmed: 'Bush confirmed', 'not-entered': 'Bush not entered' })[item.bushParticipation] || 'Bush entry unconfirmed';
