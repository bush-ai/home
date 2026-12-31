import { data, event } from '../data.js';
import { socialIdentity } from '../social-identity.js';
import { sitePath } from '../base.js';
import { isVideo, resolveMedia } from '../media/resolve.js';

export const prerender = true;

export function GET() {
  const entries = [];
  const add = (title, type, context, href, terms = '', media) => {
    if (title && href) entries.push({ title, type, context: context || '', href, terms, media });
  };

  for (const person of data.players) {
    add(person.handle, 'Player', person.aliases.length ? `Also known as ${person.aliases.join(', ')}` : person.bio,
      sitePath(`players/${person.id}/`), person.aliases.join(' '));
  }
  for (const item of data.events) {
    const context = [item.startDate || 'Date unavailable', item.state, `Bush participation ${item.bushParticipation}`].join(' · ');
    add(item.title, 'Event', context, sitePath('events/#schedule'));
  }
  for (const result of data.results) {
    const tournament = event(result.eventId)?.title || '';
    const score = result.score ? `${result.score.bush}–${result.score.opponent}` : 'Score unavailable';
    const outcome = result.outcome === 'unknown' ? 'Outcome unavailable' : result.outcome.replaceAll('-', ' ');
    add(`Bush vs. ${result.opponent || 'opponent unavailable'}`, 'Result',
      [tournament, score, outcome, result.playedOn].filter(Boolean).join(' · '), sitePath(`events/#result-${result.id}`), tournament);
  }
  const matches = new Map();
  for (const match of data.playerMatches) {
    const key = `${match.matchId.toLowerCase()}|${match.team.toLowerCase()}`;
    if (!matches.has(key)) matches.set(key, { match, players: [] });
    const person = data.players.find(player => player.id === match.playerId);
    if (person) matches.get(key).players.push(person.handle, ...person.aliases);
  }
  for (const { match, players } of matches.values()) {
    const tournament = event(match.eventId)?.title || '';
    const score = match.score ? `${match.score.team}–${match.score.opponent}` : 'Score unavailable';
    const outcome = match.outcome === 'unknown' ? 'Outcome unavailable' : match.outcome.replaceAll('-', ' ');
    add(`${match.team} vs. ${match.opponent || 'opponent unavailable'}`, 'Player match',
      [tournament, score, outcome, match.playedOn].filter(Boolean).join(' · '),
      sitePath(`players/${match.playerId}/#match-${match.matchId}`), players.join(' '));
  }
  for (const project of data.projects) {
    if (new URL(project.url).hostname === 'github.com') continue;
    add(project.title, 'Project', project.summary || project.description, sitePath(`projects/${project.id}/`), project.description || '');
  }

  const seen = new Set();
  for (const [type, items] of [['Media', data.media], ['Clip', data.clips], ['Community post', data.community]]) {
    for (const item of items) {
      const identity = socialIdentity(item.platform, item.url) || item.url;
      if (seen.has(identity)) continue;
      seen.add(identity);
      const context = [item.publishedOn || 'Date unavailable', item.author ? `@${item.author.replace(/^@/, '')}` : item.platform, item.summary].filter(Boolean).join(' · ');
      const media = resolveMedia(item);
      add(item.title, type, context, item.url, item.summary || '', media ? { ratio: item.aspectRatio, video: isVideo(media) } : undefined);
    }
  }

  return new Response(JSON.stringify(entries), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
