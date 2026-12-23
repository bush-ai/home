// Compare each observed value with the highest recorded Bush value in the same
// series or map. Separate rows for one player/scope may carry different metrics.
const dimensions = [
  { key: 'kd', label: 'K/D', scope: 'series' },
  { key: 'kills', label: 'Kills', scope: 'series' },
  { key: 'damage', label: 'Damage', scope: 'series' },
  { key: 'hillSeconds', label: 'Hill time', scope: 'map', mode: 'hardpoint' },
  { key: 'firstBloods', label: 'First bloods', scope: 'map', mode: 'search' }
];

export function buildPlayerReport(results, playerId) {
  const observations = Object.fromEntries(dimensions.map(d => [d.key, []]));
  const series = [];

  for (const result of results) {
    const scopes = new Map();
    for (const row of result.playerStats) {
      if (row.status !== 'confirmed') continue;
      const scope = row.mapId || 'series';
      if (!scopes.has(scope)) scopes.set(scope, new Map());
      const players = scopes.get(scope);
      if (!players.has(row.playerId)) players.set(row.playerId, {});
      for (const [metric, value] of Object.entries(row.metrics)) {
        players.get(row.playerId)[metric] = { value, url: row.sourceUrl };
      }
    }

    const ownSeries = scopes.get('series')?.get(playerId);
    if (ownSeries) series.push({ result, metrics: ownSeries });

    for (const [scope, players] of scopes) {
      const own = players.get(playerId);
      if (!own) continue;
      const map = result.maps.find(item => item.id === scope);
      for (const dimension of dimensions) {
        if ((scope === 'series') !== (dimension.scope === 'series')) continue;
        if (dimension.mode && !map?.mode?.toLowerCase().includes(dimension.mode)) continue;
        const ownMetric = own[dimension.key];
        const values = [...players.values()].map(p => p[dimension.key]).filter(Boolean);
        if (!ownMetric || values.length < 2) continue;
        const highest = Math.max(...values.map(metric => metric.value));
        if (highest === 0) continue;
        observations[dimension.key].push({ ratio: ownMetric.value / highest, sources: [...new Set([ownMetric.url, ...values.filter(metric => metric.value === highest).map(metric => metric.url)])] });
      }
    }
  }

  const axes = dimensions.flatMap(dimension => {
    const values = observations[dimension.key];
    if (!values.length) return [];
    return [{
      ...dimension,
      value: Math.round(values.reduce((sum, item) => sum + item.ratio, 0) / values.length * 100),
      count: values.length,
      sources: [...new Set(values.flatMap(item => item.sources))]
    }];
  });
  return { axes, series };
}
