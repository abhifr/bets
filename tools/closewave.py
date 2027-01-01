import json, sys, urllib.request, datetime
sys.path.insert(0, '/mnt/files')
import close_lib as C
RAW = 'https://raw.githubusercontent.com/abhifr/bets/main/'
import os
DATE = os.environ.get('NBA_DATE') or json.loads(urllib.request.urlopen(RAW + 'data/dates.json', timeout=20).read().decode())[-1]  # latest card unless NBA_DATE is set

def restore():
    """Sandbox files can vanish. Re-download the library and the game list from the repo."""
    for src, dst in [('tools/close_lib.py', 'close_lib.py'), ('data/odds.json', 'odds.json'), ('tools/closewave.py', 'closewave.py')]:
        open('/mnt/files/' + dst, 'w').write(urllib.request.urlopen(RAW + src, timeout=30).read().decode())

def fetch(path, default=None):
    try:
        return json.loads(urllib.request.urlopen(RAW + path, timeout=20).read().decode())
    except Exception:
        return default

def find_book(d):
    while isinstance(d, dict) and 'bookmakers' not in d and 'data' in d:
        d = d['data']
    return d

def run_wave(run_tool, games_to_pull, pull=None, commit=True):
    picks = fetch('data/%s/picks.json' % DATE)
    odds = json.load(open('/mnt/files/odds.json'))
    ge = C.game_events(odds['games'])
    need = C.needed(picks)
    events, credits, errs = [], 0, []
    for g in games_to_pull:
        mk = need.get(g)
        if not mk:
            continue
        args = {'sport': 'basketball_nba', 'eventId': ge[g], 'markets': ','.join(mk), 'bookmakers': C.BOOKS, 'oddsFormat': 'american'}
        res, err = (pull or run_tool)('THE_ODDS_API_GET_EVENT_ODDS', args)
        d = find_book(res['data'] if isinstance(res, dict) and 'data' in res else res)
        if err or not isinstance(d, dict) or 'bookmakers' not in d:
            errs.append((g, str(err)[:120])); continue
        events.append((ge[g], d)); credits += len(mk)
    R = C.normalize(events)
    closing = fetch('data/%s/closing.json' % DATE, {})
    done = [g for g in games_to_pull if any(e[0] == ge[g] for e in events)]
    now = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat().replace('+00:00', 'Z')
    out = C.update(closing, picks, R, odds['games'], set(done), now)
    js = json.dumps(out, separators=(',', ':'))
    stat = {}
    for l in out['legs'].values():
        stat[l['st']] = stat.get(l['st'], 0) + 1
    info = {'pulled': done, 'credits': credits, 'errors': errs, 'legs': len(out['legs']), 'status': stat}
    if commit and done:
        r, e = run_tool('GITHUB_COMMIT_MULTIPLE_FILES', {'owner': 'abhifr', 'repo': 'bets', 'branch': 'main',
            'message': 'Closing prices: ' + ', '.join(done), 'upserts': [{'path': 'data/%s/closing.json' % DATE, 'content': js, 'encoding': 'utf-8'}]})
        info['commit'] = str(e) if e else 'ok'
    return info, out
