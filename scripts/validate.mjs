import fs from 'node:fs';
import { socialIdentity, isCanonicalSocialUrl } from '../src/social-identity.js';
import Ajv from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
const ajv=new Ajv({allErrors:true,strict:false});addFormats(ajv);
const names=['events','results','players','rosters','clips','community-posts','bushai-media','fun-facts','projects','player-matches','the-cord','creators'];
const files={};let errors=0;
function fail(file,id,field,message){console.error(`${file}.json [${id}] ${field}: ${message}`);errors++}
for(const name of names){
 let data;try{data=JSON.parse(fs.readFileSync(`data/${name}.json`,'utf8'))}catch(e){fail(name,'file','JSON',e.message);continue}
 const validate=ajv.compile(JSON.parse(fs.readFileSync(`schemas/${name}.schema.json`,'utf8')));if(!validate(data)){for(const error of validate.errors){const index=error.instancePath.match(/^\/records\/(\d+)/)?.[1];fail(name,data.records?.[index]?.id??'file',error.instancePath||'root',error.message)}continue}files[name]=data.records;
 if (name === 'the-cord') {
   const dates = new Set();
   let previousDate;
   for (const record of data.records) {
     if (record.id !== 'cord-' + record.date) fail(name, record.id, 'id', 'must match cord-YYYY-MM-DD for the record date');
     if (dates.has(record.date)) fail(name, record.id, 'date', 'duplicate');
     if (previousDate && previousDate < record.date) fail(name, record.id, 'date', 'must be in newest-first order');
     dates.add(record.date);
     previousDate = record.date;
   }
   continue;
 }
 if (name === 'creators') {
   const ids = new Set();
   const profiles = {
     x: /^https:\/\/x\.com\/[a-z0-9_]+\/?$/i,
     youtube: /^https:\/\/(?:www\.)?youtube\.com\/(?:@[a-z0-9_.-]+|channel\/[a-z0-9_-]+)\/?$/i,
     twitch: /^https:\/\/(?:www\.)?twitch\.tv\/[a-z0-9_]+\/?$/i,
   };
   for (const record of data.records) {
     if (ids.has(record.id)) fail(name, record.id, 'id', 'duplicate');
     ids.add(record.id);
     if (record.image && !fs.existsSync(`public/creators/${record.image}`)) fail(name, record.id, 'image', 'missing profile asset');
     const platforms = new Set();
     for (const link of record.links) {
       if (platforms.has(link.platform)) fail(name, record.id, 'links.platform', 'duplicate platform');
       platforms.add(link.platform);
       if (!profiles[link.platform].test(link.url)) fail(name, record.id, 'links.url', 'expected a direct profile URL for the platform');
     }
   }
   continue;
 }
 const ids=new Set();for(const r of data.records){if(ids.has(r.id))fail(name,r.id,'id','duplicate');ids.add(r.id);for(const s of r.sources){if(s.checkedAt>r.verifiedAt)fail(name,r.id,'sources.checkedAt','later than record verification');try{if(new URL(s.url).username||new URL(s.url).password)fail(name,r.id,'sources.url','credentials forbidden')}catch{}}
 if(r.thumbnail){const t=r.thumbnail;const source=r.sources.find(s=>s.url===t.sourceUrl);const image=r.sources.find(s=>s.url===t.url);if(!source)fail(name,r.id,'thumbnail.sourceUrl','missing parent source');if(!image)fail(name,r.id,'thumbnail.url','missing verified image source');else if(t.verifiedAt>image.checkedAt)fail(name,r.id,'thumbnail.verifiedAt','later than image source check');if(t.verifiedAt>r.verifiedAt)fail(name,r.id,'thumbnail.verifiedAt','later than parent');for(const [k,v] of [['url',t.url],['sourceUrl',t.sourceUrl]]){try{const u=new URL(v);if(u.protocol!=='https:'||!u.hostname||u.username||u.password)fail(name,r.id,'thumbnail.'+k,'requires HTTPS without credentials')}catch{fail(name,r.id,'thumbnail.'+k,'invalid URL')}}}
 if(r.snapshots){const seen=new Set();for(const s of r.snapshots){const source=r.sources.find(x=>x.url===s.sourceUrl);if(!source)fail(name,r.id,'snapshots.sourceUrl','missing parent source');else if(s.observedAt>source.checkedAt)fail(name,r.id,'snapshots.observedAt','later than source check');const key=s.sourceUrl+'|'+s.observedAt;if(seen.has(key))fail(name,r.id,'snapshots','duplicate observation');seen.add(key)}}
 }
}
if(Object.keys(files).length===names.length){
 const has=(name,id)=>files[name].some(r=>r.id===id);
 for (const creator of files.creators) {
   for (const id of creator.contentIds) {
     if (!has('community-posts', id) && !has('clips', id)) fail('creators', creator.id, 'contentIds', `unknown content ID ${id}`);
   }
 }
 for(const r of files.results){if(!has('events',r.eventId))fail('results',r.id,'eventId','missing event');if(r.rosterId&&!has('rosters',r.rosterId))fail('results',r.id,'rosterId','missing roster');const mapIds=new Set(),mapNumbers=new Set(),metrics=new Set();for(const m of r.maps){if(mapIds.has(m.id)||mapNumbers.has(m.number))fail('results',r.id,'maps','duplicate map ID or number');mapIds.add(m.id);mapNumbers.add(m.number)}for(const s of r.playerStats){if(!has('players',s.playerId))fail('results',r.id,'playerStats.playerId','missing player');if(s.mapId&&!mapIds.has(s.mapId))fail('results',r.id,'playerStats.mapId','missing map');if(!r.sources.some(x=>x.url===s.sourceUrl))fail('results',r.id,'playerStats.sourceUrl','missing parent source');if(s.verifiedAt>r.verifiedAt)fail('results',r.id,'playerStats.verifiedAt','later than parent');if(s.status==='incomplete'&&!s.note)fail('results',r.id,'playerStats.note','required');for(const k of Object.keys(s.metrics)){const key=[s.playerId,s.mapId,k].join('|');if(metrics.has(key))fail('results',r.id,'playerStats.metrics','duplicate player/scope/metric');metrics.add(key)}}if(r.score&&['win','loss','draw'].includes(r.outcome)){const sign=Math.sign(r.score.bush-r.score.opponent);if(sign!==({win:1,loss:-1,draw:0})[r.outcome])fail('results',r.id,'score','inconsistent outcome')}}
 for(const r of files['player-matches']){if(!has('players',r.playerId))fail('player-matches',r.id,'playerId','missing player');if(!has('events',r.eventId))fail('player-matches',r.id,'eventId','missing event');for(const row of r.statRows){if(row.mapId&&!r.maps.some(m=>m.id===row.mapId))fail('player-matches',r.id,'statRows.mapId','missing map');if(!r.sources.some(source=>source.url===row.sourceUrl))fail('player-matches',r.id,'statRows.sourceUrl','missing parent source');if(row.verifiedAt>r.verifiedAt)fail('player-matches',r.id,'statRows.verifiedAt','later than parent')}}
 for(const r of files.rosters){const members=new Set();for(const m of r.members){if(!has('players',m.playerId))fail('rosters',r.id,'members','missing player');if(members.has(m.playerId))fail('rosters',r.id,'members','duplicate player');members.add(m.playerId)}if(r.startedOn&&r.endedOn&&r.startedOn>r.endedOn)fail('rosters',r.id,'endedOn','before start');if(r.state==='current'&&r.endedOn)fail('rosters',r.id,'endedOn','current roster has end date')}
 for(const r of files.events){if(r.startDate&&r.endDate&&r.startDate>r.endDate)fail('events',r.id,'endDate','before start');if(r.startsAt&&(!r.startDate||!r.timeZone))fail('events',r.id,'startsAt','requires date and time zone');if(r.timeZone){try{const formatted=new Intl.DateTimeFormat('en-CA',{timeZone:r.timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(r.startsAt));if(r.startsAt&&formatted!==r.startDate)fail('events',r.id,'startsAt','does not match local date')}catch{fail('events',r.id,'timeZone','invalid time zone')}}}
 for(const r of files.clips)for(const id of r.playerIds)if(!has('players',id))fail('clips',r.id,'playerIds','missing player');
 for(const r of files['fun-facts']){if(r.kind==='anniversary'&&!r.occurredOn)fail('fun-facts',r.id,'occurredOn','required for anniversary');if(r.kind==='record'&&!r.recordScope)fail('fun-facts',r.id,'recordScope','required for record')}
 for(const name of ['clips','community-posts','bushai-media']){const seen=new Set();for(const r of files[name]){const key=socialIdentity(r.platform,r.url);if(!key)fail(name,r.id,'url','invalid platform URL');else if(!isCanonicalSocialUrl(r.platform,r.url))fail(name,r.id,'url','must use the canonical platform URL');else if(seen.has(key))fail(name,r.id,'url','duplicate social identity');if(key)seen.add(key)}}
}
if(errors){console.error(`${errors} validation error(s).`);process.exitCode=1}else console.log('All data files passed schema and semantic validation.');
