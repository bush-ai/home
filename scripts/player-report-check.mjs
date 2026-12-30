import assert from 'node:assert/strict';
import { buildPlayerReport } from '../src/player-report.js';

const row = (playerId, mapId, metrics, sourceUrl, status = 'confirmed') => ({playerId,mapId,metrics,sourceUrl,status});
const result = {
  id:'fixture', maps:[{id:'hp',mode:'Hardpoint'},{id:'snd',mode:'Search and Destroy'}],
  playerStats:[
    row('a',null,{kills:0,kd:1},'https://example.com/a'),
    row('a',null,{damage:50},'https://example.com/a-damage'),
    row('b',null,{kills:10,kd:2,damage:100},'https://example.com/b'),
    row('a','hp',{hillSeconds:20},'https://example.com/hp-a'),
    row('b','hp',{hillSeconds:40},'https://example.com/hp-b'),
    row('a','snd',{firstBloods:0},'https://example.com/snd-a'),
    row('b','snd',{firstBloods:0},'https://example.com/snd-b'),
    row('c',null,{kills:100},'https://example.com/incomplete','incomplete')
  ]
};
const report = buildPlayerReport([result], 'a');
assert.equal(report.series.length, 1);
assert.deepEqual(report.axes.map(({key,value,count})=>({key,value,count})), [
  {key:'kd',value:50,count:1},
  {key:'kills',value:0,count:1},
  {key:'damage',value:50,count:1},
  {key:'hillSeconds',value:50,count:1}
]);
assert.deepEqual(report.axes.find(axis=>axis.key==='damage').sources.sort(), ['https://example.com/a-damage','https://example.com/b']);
assert.equal(buildPlayerReport([result], 'missing').axes.length, 0);
assert.equal(buildPlayerReport([{...result,playerStats:[result.playerStats[0]]}], 'a').axes.length, 0);
console.log('Player report calculations passed.');
