"""Refresh existing Cup 1–4 match statistics from OMiT, without dropping evidence."""
import argparse
import copy
import datetime
import json
import re
import shutil
import subprocess
import tempfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'data'
CUPS = {f'mw4-na-cup-{number}' for number in range(1, 5)}
CUSTOM = 'mw4-player-report-v1/'
FIELDS = {'results': 'playerStats', 'player-matches': 'statRows'}
METRICS = {'kills': 'k', 'deaths': 'd', 'assists': 'a', 'damage': 'damage', 'hillSeconds': 'hillTime', 'firstBloods': 'firstBloods'}


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def match_data(url):
    request = urllib.request.Request(url, headers={'User-Agent': 'BushAI statistics refresh'})
    with urllib.request.urlopen(request, timeout=30) as response:
        html = response.read().decode('utf-8')
    for encoded in re.findall(r'self\.__next_f\.push\((.*?)\)</script>', html):
        payload = json.loads(encoded)
        if len(payload) < 2 or not isinstance(payload[1], str):
            continue
        start = payload[1].find('{"overview":')
        if start >= 0:
            data = json.JSONDecoder().raw_decode(payload[1][start:])[0]
            if isinstance(data.get('overview'), list) and isinstance(data.get('maps'), list):
                return data
    raise ValueError(f'{url}: match statistics unavailable or format changed')


def observed_player(record, row, field, data, players, rosters):
    player_id = row.get('playerId', record.get('playerId'))
    player = players[player_id]
    names = {player['handle'].casefold(), *(alias.casefold() for alias in player['aliases'])}
    if player_id == 'ojohnny':
        names.add('johnny')
    team = record.get('team') or rosters.get(record.get('rosterId'), {}).get('teamName')
    if not team and record.get('opponent'):
        teams = [data['team1Name'], data['team2Name']]
        if sum(name.casefold() == record['opponent'].casefold() for name in teams) == 1:
            team = next(name for name in teams if name.casefold() != record['opponent'].casefold())
    if not team:
        raise ValueError(f"{record['id']}: team unavailable")
    if row['mapId'] is None:
        candidates = data['overview']
    else:
        own_map = next(m for m in record['maps'] if m['id'] == row['mapId'])
        maps = [m for m in data['maps'] if m['mapNumber'] == own_map['number'] and m['mapName'].casefold() == own_map['name'].casefold() and m['mode'].casefold() == own_map['mode'].casefold()]
        if len(maps) != 1:
            raise ValueError(f"{record['id']}: map mismatch {row['mapId']}")
        candidates = maps[0]['players']
    candidates = [p for p in candidates if p['playerName'].casefold() in names and p['teamName'].casefold() == team.casefold()]
    if len(candidates) != 1:
        raise ValueError(f"{record['id']}: player or team mismatch for {player_id}")
    return candidates[0]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dry-run', action='store_true', help='verify and validate without changing data files')
    args = parser.parse_args()
    original = {name: (DATA / f'{name}.json').read_bytes() for name in FIELDS}
    documents = {name: read_json(DATA / f'{name}.json') for name in FIELDS}
    players = {p['id']: p for p in read_json(DATA / 'players.json')['records']}
    rosters = {r['id']: r for r in read_json(DATA / 'rosters.json')['records']}
    staged = copy.deepcopy(documents)
    groups = {}
    for name, field in FIELDS.items():
        for record in staged[name]['records']:
            if record['eventId'] not in CUPS:
                continue
            urls = [source['url'] for source in record['sources'] if re.fullmatch(r'https://stats\.omit\.gg/matches/MW4-\d+/', source['url'])]
            if len(urls) != 1:
                continue
            rows = [row for row in record[field] if row['status'] == 'confirmed' and (row['sourceUrl'] == urls[0] or CUSTOM in row['sourceUrl'])]
            if rows:
                groups.setdefault(urls[0], []).append((record, field, rows))
    if not groups:
        raise ValueError('No supported OMiT match records found')
    timestamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    checked = {'playerStats': 0, 'statRows': 0}
    migrated = {'playerStats': 0, 'statRows': 0}
    added_metrics = 0
    for url, records in groups.items():
        data = match_data(url)
        for record, field, rows in records:
            for row in rows:
                observed = observed_player(record, row, field, data, players, rosters)
                for metric, value in row['metrics'].items():
                    if metric == 'kd':
                        actual = observed['k'] / observed['d'] if observed.get('d') else None
                        agrees = actual is not None and abs(actual - value) <= 0.00501
                    else:
                        actual = observed.get(METRICS.get(metric, ''))
                        agrees = metric in METRICS and actual == value
                    if not agrees:
                        raise ValueError(f"{record['id']} {row.get('playerId', record.get('playerId'))} {row['mapId']}: {metric} differs ({value} vs {actual})")
                if CUSTOM in row['sourceUrl']:
                    migrated[field] += 1
                    row['sourceUrl'] = url
                row['verifiedAt'] = max(row['verifiedAt'], timestamp)
                checked[field] += 1
                player_id = row.get('playerId', record.get('playerId'))
                same_scope = [other for other in record[field] if other.get('playerId', record.get('playerId')) == player_id and other['mapId'] == row['mapId']]
                for metric, source_key in METRICS.items():
                    value = observed.get(source_key)
                    if value is not None and all(metric not in other['metrics'] for other in same_scope):
                        row['metrics'][metric] = value
                        added_metrics += 1
            combined = []
            by_scope = {}
            for row in record[field]:
                key = (row.get('playerId', record.get('playerId')), row['mapId'], row['sourceUrl'], row['status'])
                if row['sourceUrl'] == url and row['status'] == 'confirmed' and key in by_scope:
                    previous = by_scope[key]
                    for metric, value in row['metrics'].items():
                        if metric in previous['metrics'] and previous['metrics'][metric] != value:
                            raise ValueError(f"{record['id']}: conflicting {metric} in duplicate scope")
                        previous['metrics'][metric] = value
                else:
                    combined.append(row)
                    by_scope[key] = row
            record[field] = combined
            source = next(source for source in record['sources'] if source['url'] == url)
            source['checkedAt'] = max(source['checkedAt'], timestamp)
            record['verifiedAt'] = max(record['verifiedAt'], timestamp)
    print(f'Checked {len(groups)} OMiT matches; verified rows {checked}; migrated custom-source rows {migrated}; added {added_metrics} observed metrics.')
    with tempfile.TemporaryDirectory(prefix='bushai-omit-') as folder:
        temp = Path(folder)
        shutil.copytree(DATA, temp / 'data')
        shutil.copytree(ROOT / 'schemas', temp / 'schemas')
        for name, document in staged.items():
            (temp / 'data' / f'{name}.json').write_text(json.dumps(document, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        validation = subprocess.run(['node', str(ROOT / 'scripts' / 'validate.mjs')], cwd=temp, check=False)
        if validation.returncode:
            raise ValueError('Staged data failed validation')
        if args.dry_run:
            print('Dry run passed; live data unchanged.')
            return
        for name, contents in original.items():
            if (DATA / f'{name}.json').read_bytes() != contents:
                raise ValueError(f'{name}.json changed during refresh; run it again')
        try:
            for name in FIELDS:
                shutil.copyfile(temp / 'data' / f'{name}.json', DATA / f'{name}.json')
        except Exception:
            for name, contents in original.items():
                (DATA / f'{name}.json').write_bytes(contents)
            raise
        print('Validated data saved. Existing source links were preserved.')


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        raise SystemExit(f'OMiT refresh stopped without changing data: {error}')
