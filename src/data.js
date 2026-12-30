import events from '../data/events.json';
import results from '../data/results.json';
import players from '../data/players.json';
import rosters from '../data/rosters.json';
import clips from '../data/clips.json';
import community from '../data/community-posts.json';
import media from '../data/bushai-media.json';
import facts from '../data/fun-facts.json';
import projects from '../data/projects.json';
import playerMatches from '../data/player-matches.json';
import theCord from '../data/the-cord.json';
import creators from '../data/creators.json';
export const creatorDirectory = creators.records;
export const data={theCord:theCord.records,events:events.records,results:results.records,players:players.records,rosters:rosters.records,clips:clips.records,community:community.records,media:media.records,facts:facts.records,projects:projects.records,playerMatches:playerMatches.records};
export const player=(id)=>data.players.find(p=>p.id===id);
export const event=(id)=>data.events.find(e=>e.id===id);
export const recent=(items)=>[...items].sort((a,b)=>(b.publishedOn||'').localeCompare(a.publishedOn||''));
export const snapshot=(item)=>[...(item.snapshots||[])].sort((a,b)=>b.observedAt.localeCompare(a.observedAt))[0];

// Explicit event IDs prevent historical and current game statistics from being combined.
export const seasonForResult = result => result.eventId.startsWith('bo7-2026-') ? 'BO7 - 2026 season (historical)' : (result.eventId.startsWith('mw4-') || result.eventId === 'bush-5k-cup-2026') ? 'MW4 - current season' : 'Season not specified';
