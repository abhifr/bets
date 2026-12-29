"""Closing-price capture for the NBA picks site.

normalize(): Odds API event responses -> {(event_id, market, player, line, side): {book: american_price}}
update(): grade each pick's price against the closing market and write the legs into closing.json.

Two measures per leg (positive is better for the bettor):
  clv_book  closing implied chance at the pick's own book minus the implied chance of the price taken, in points.
            Same book, same vig, so this is classic closing line value. Only exists when that book still posts the line.
  edge_cons closing consensus no-vig chance of the pick's side minus the break-even of the price taken, in points.
            Consensus is the average over books that post both sides of the same line.
A leg whose line is gone at the close is marked line_moved and keeps the lines still posted.
"""
import re, unicodedata, statistics

ABBR = {'Atlanta Hawks':'ATL','Boston Celtics':'BOS','Brooklyn Nets':'BKN','Charlotte Hornets':'CHA','Chicago Bulls':'CHI',
 'Cleveland Cavaliers':'CLE','Dallas Mavericks':'DAL','Denver Nuggets':'DEN','Detroit Pistons':'DET','Golden State Warriors':'GSW',
 'Houston Rockets':'HOU','Indiana Pacers':'IND','Los Angeles Clippers':'LAC','Los Angeles Lakers':'LAL','Memphis Grizzlies':'MEM',
 'Miami Heat':'MIA','Milwaukee Bucks':'MIL','Minnesota Timberwolves':'MIN','New Orleans Pelicans':'NOP','New York Knicks':'NYK',
 'Oklahoma City Thunder':'OKC','Orlando Magic':'ORL','Philadelphia 76ers':'PHI','Phoenix Suns':'PHX','Portland Trail Blazers':'POR',
 'Sacramento Kings':'SAC','San Antonio Spurs':'SAS','Toronto Raptors':'TOR','Utah Jazz':'UTA','Washington Wizards':'WAS'}
BOOK_KEY = {'DraftKings':'draftkings','FanDuel':'fanduel','BetMGM':'betmgm','ESPN BET':'espnbet','theScore Bet':'espnbet',
 'Hard Rock Bet':'hardrockbet','Bally Bet':'ballybet','BetRivers':'betrivers','betPARX':'betparx'}
MKT = {'pts':'player_points','reb':'player_rebounds','ast':'player_assists','fg3m':'player_threes'}
BOOKS = 'draftkings,fanduel,betmgm,espnbet,hardrockbet,ballybet,betrivers,betparx'
SIDE = {'Over':'O','Under':'U'}

def nm(s):
    return re.sub('[^a-z]', '', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower())

def imp(o):
    return 100 / (o + 100) if o > 0 else -o / (-o + 100)

def normalize(events):
    """events: list of (event_id, odds_response). Returns dict keyed (event_id, market, nm(player), line, side)."""
    R = {}
    for ev, d in events:
        for b in d.get('bookmakers', []):
            for m in b.get('markets', []):
                for o in m.get('outcomes', []):
                    p = o.get('description'); s = SIDE.get(o.get('name'))
                    if not p or not s or o.get('point') is None:
                        continue
                    R.setdefault((ev, m['key'], nm(p), o['point'], s), {})[b['key']] = o['price']
    return R

def needed(picks):
    """Which (game abbreviation -> markets) the card needs, so a pull only buys what it will use."""
    need = {}
    for l in picks['legs']:
        need.setdefault(l['game'], set()).add(MKT[l['market']])
    return {g: sorted(v) for g, v in need.items()}

def game_events(games):
    return {ABBR[g['away']] + '@' + ABBR[g['home']]: g['id'] for g in games}

def grade_leg(l, R, ev):
    side = 'O' if l['side'] == 'over' else 'U'
    opp = 'U' if side == 'O' else 'O'
    m = MKT[l['market']]; p = nm(l['player'])
    out = {'id': l['id'], 'pick': l['odds'], 'line': l['line'], 'book': l['book']}
    r = R.get((ev, m, p, l['line'], side))
    if r is None:
        lines = sorted({k[3] for k in R if k[0] == ev and k[1] == m and k[2] == p})
        out['st'] = 'line_moved' if lines else 'no_market'
        if lines:
            out['lines'] = lines
        return out
    r2 = R.get((ev, m, p, l['line'], opp), {})
    fairs = []
    for b, a in r.items():
        c = r2.get(b)
        if c is not None:
            ia, ic = imp(a), imp(c)
            fairs.append(ia / (ia + ic))
    be = imp(l['odds'])
    out['st'] = 'matched'
    if fairs:
        f = statistics.mean(fairs)
        out['fair'] = round(f * 100, 1); out['n'] = len(fairs); out['edge_cons'] = round((f - be) * 100, 1)
    bk = BOOK_KEY.get(l['book'])
    if bk and bk in r:
        out['close'] = r[bk]; out['clv_book'] = round((imp(r[bk]) - be) * 100, 1)
    return out

def update(closing, picks, R, games, pulled, now):
    """pulled: game abbreviations pulled in this wave. Replaces those games' legs, keeps the rest."""
    ge = game_events(games)
    legs = {str(k): v for k, v in closing.get('legs', {}).items()}
    pt = dict(closing.get('pulled', {}))
    for l in picks['legs']:
        if l['game'] in pulled:
            legs[str(l['id'])] = grade_leg(l, R, ge[l['game']])
    for g in pulled:
        pt[g] = now
    return {'date': picks['date'], 'legs': legs, 'pulled': pt}
