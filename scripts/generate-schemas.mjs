import fs from 'node:fs';
const text={type:'string',minLength:1,pattern:'^\\S(?:.*\\S)?$'}, id={type:'string',pattern:'^[a-z0-9]+(?:-[a-z0-9]+)*$'}, url={type:'string',format:'uri',pattern:'^https://'}, date={type:'string',format:'date'}, timestamp={type:'string',format:'date-time',pattern:'^\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\dZ$'}, count={type:'integer',minimum:0}, ratio={type:'number',minimum:0};
const nullable=s=>({anyOf:[s,{type:'null'}]});const array=(items,extra={})=>({type:'array',items,...extra});const choice=(...values)=>({enum:values});
const object=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const source=object({url,checkedAt:timestamp,label:text},['url','checkedAt']);
const snapshot=object({sourceUrl:url,observedAt:timestamp,views:count,likes:count,reposts:count,replies:count},['sourceUrl','observedAt']);snapshot.anyOf=['views','likes','reposts','replies'].map(key=>({required:[key]}));
const thumbnail=object({url,sourceUrl:url,verifiedAt:timestamp,alt:text},['url','sourceUrl','verifiedAt']);
const metrics=object({kills:count,deaths:count,assists:count,damage:count,kd:ratio,firstBloods:count,hillSeconds:count},[]);metrics.minProperties=1;
const score=object({bush:count,opponent:count});
const map=object({id,number:{type:'integer',minimum:1},name:nullable(text),mode:nullable(text),score:nullable(score)});
const playerStat=object({playerId:id,mapId:nullable(id),metrics,status:choice('confirmed','incomplete'),sourceUrl:url,verifiedAt:timestamp,note:text},['playerId','mapId','metrics','status','sourceUrl','verifiedAt']);
const common={id,status:choice('confirmed','incomplete'),verifiedAt:timestamp,sources:array(source,{minItems:1}),note:text};
const eventDetails={location:text,onlineStatus:choice('online','in-person','hybrid'),bracketUrl:url,broadcastUrl:url};
const playback={hasVideo:{type:'boolean'},aspectRatio:choice('9:16'),durationSeconds:{type:'integer',minimum:1}};
const definitions={
 'events':[{title:text,region:text,startDate:nullable(date),endDate:nullable(date),startsAt:nullable(timestamp),timeZone:nullable(text),state:choice('scheduled','postponed','cancelled','completed'),bushParticipation:choice('confirmed','unconfirmed','not-entered'),...eventDetails},['title','startDate','endDate','startsAt','timeZone','state','bushParticipation']],
 'results':[{eventId:id,rosterId:id,opponent:nullable(text),playedOn:nullable(date),outcome:choice('win','loss','draw','forfeit-win','forfeit-loss','unknown'),score:nullable(score),maps:array(map),playerStats:array(playerStat),...eventDetails},['eventId','opponent','playedOn','outcome','score','maps','playerStats']],
 'players':[{handle:text,aliases:array(text,{uniqueItems:true}),bio:text,links:array(object({label:text,url}))},['handle','aliases','links']],
 'rosters':[{teamName:text,season:text,state:choice('current','former','unknown'),startedOn:nullable(date),endedOn:nullable(date),members:array(object({playerId:id,role:choice('player','substitute','coach')}))},['teamName','season','state','startedOn','endedOn','members']],
 'clips':[{title:text,platform:choice('twitch','x','youtube','reddit'),url,publishedOn:nullable(date),...playback,playerIds:array(id,{uniqueItems:true}),snapshots:array(snapshot)},['title','platform','url','publishedOn','playerIds','snapshots']],
 'community-posts':[{title:text,platform:choice('x','youtube','reddit'),url,author:text,publishedOn:nullable(date),...playback,summary:text,snapshots:array(snapshot)},['title','platform','url','author','publishedOn','snapshots']],
 'bushai-media':[{title:text,kind:choice('video','story'),platform:choice('x'),url,publishedOn:nullable(date),summary:text,snapshots:array(snapshot)},['title','kind','platform','url','publishedOn','snapshots']],
 'fun-facts':[{title:text,text,kind:choice('fact','anniversary','record'),occurredOn:nullable(date),recordScope:text},['title','text','kind','occurredOn']],
 'projects':[{title:text,kind:choice('stats','game','directory'),url,summary:text,description:text},['title','kind','url']]
};
for(const [name,[fields,required]] of Object.entries(definitions)){const record=object({...common,...fields,...(['clips','community-posts','bushai-media'].includes(name)?{thumbnail}:{})},['id','status','verifiedAt','sources',...required]);record.allOf=[{if:{properties:{status:{const:'incomplete'}}},then:{required:['note']}}];const schema={$schema:'https://json-schema.org/draft/2020-12/schema',title:name,...object({schemaVersion:{const:1},records:array(record)})};fs.writeFileSync(`schemas/${name}.schema.json`,JSON.stringify(schema,null,2)+'\n')}

const cordHighlight = object({ title: text, summary: text });
const cordRecord = object({
  id: { type: 'string', pattern: '^cord-[0-9]{4}-[0-9]{2}-[0-9]{2}$' },
  date,
  headline: text,
  highlights: array(cordHighlight, { minItems: 1, maxItems: 10 }),
  sourceLabel: text,
  reviewedAt: timestamp,
  reportedMessageCount: count,
  coverageNote: text,
}, ['id', 'date', 'headline', 'highlights', 'sourceLabel', 'reviewedAt']);
const cordSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'the-cord',
  ...object({ schemaVersion: { const: 1 }, records: array(cordRecord) }),
};
fs.writeFileSync('schemas/the-cord.schema.json', JSON.stringify(cordSchema, null, 2) + '\n');

const creatorLink = object({ platform: choice('x', 'youtube', 'twitch'), url, sourceUrl: url, verifiedOn: date });
const creatorRecord = object({
  id,
  name: text,
  description: text,
  image: { type: 'string', pattern: '^[a-z0-9-]+\\.(?:jpg|jpeg|png|webp|avif)$' },
  authors: array(text, { uniqueItems: true }),
  links: array(creatorLink, { minItems: 1 }),
  contentIds: array(id, { uniqueItems: true }),
}, ['id', 'name', 'description', 'authors', 'links', 'contentIds']);
const creatorSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'creators',
  ...object({ schemaVersion: { const: 1 }, records: array(creatorRecord) }),
};
fs.writeFileSync('schemas/creators.schema.json', JSON.stringify(creatorSchema, null, 2) + '\n');
