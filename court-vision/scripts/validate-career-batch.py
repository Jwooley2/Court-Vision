#!/usr/bin/env python3
"""Court Vision career batch checker (policy v2). Reads local files, never writes production."""
import argparse, csv, json, re, sys
from datetime import date
from pathlib import Path
from urllib.parse import urlparse
from collections import defaultdict

COUNTS = ('seasons','games','points','rebounds','assists','steals','blocks','fgm','fga','three_made','three_attempted','ftm','fta')
FLEX = ('steals','blocks','three_made','three_attempted')
REF = {'nba': ('nba.com',), 'bref': ('basketball-reference.com',)}
KEY = re.compile(r'[a-z0-9]+(?:_[a-z0-9]+)*\Z')
HEAD = {
 'players': ('player_id','name','position','teams','jerseys','bio','nba_url','bref_url','coverage_note'),
 'career': ('player_id','split','source_id','source_url','as_of',*COUNTS),
 'checks': ('player_id','split','reference','evidence_url','checked_on',*COUNTS),
 'awards': ('player_id','league','award','year','evidence_url'),
 'sources': ('source_id','domain','terms_url','review_status','reviewer','scope_note'),
}

def good_url(raw, domains=None):
    u = urlparse(raw)
    return (u.scheme == 'https' and u.hostname and u.username is None and u.password is None
            and (not domains or any(u.hostname == d or u.hostname.endswith('.' + d) for d in domains)))

def evidence_url(raw, reference):
    if good_url(raw, REF[reference]):
        return True
    u = urlparse(raw)
    return (reference == 'bref' and good_url(raw, ('sports-reference.com',))
            and u.path.startswith('/stathead/basketball/'))

def table(directory, name):
    with (directory / (name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        reader = csv.DictReader(f)
        if tuple(reader.fieldnames or ()) != HEAD[name]:
            raise ValueError(f'{name}: wrong headers; use the bundled template')
        out = []
        for row in reader:
            if None in row or None in row.values():
                raise ValueError(f'{name}:{reader.line_num}: wrong number of columns')
            out.append({k:v.strip() for k,v in row.items()})
        return out

def iso(raw):
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', raw):
        raise ValueError('expected an ISO date')
    return date.fromisoformat(raw)

def numbers(row, reference=False):
    result = {}
    for key in COUNTS:
        s = row[key]
        if not s and key in FLEX:
            result[key] = None
        elif re.fullmatch(r'0|[1-9][0-9]{0,8}', s):
            result[key] = int(s)
        else:
            raise ValueError(f'{key}: expected a nonnegative integer or allowed unknown')
    if result['games'] < 1 or not (1 <= result['seasons'] <= result['games']):
        raise ValueError('seasons/games inconsistent')
    for a,b in [('fgm','fga'),('ftm','fta'),('three_made','three_attempted')]:
        if (result[a] is None) != (result[b] is None):
            raise ValueError(f'{a}/{b}: missing only one half')
        if result[a] is not None and result[a] > result[b]:
            raise ValueError(f'{a} exceeds {b}')
    if result['three_made'] is not None:
        if result['three_made'] > result['fgm'] or result['three_attempted'] > result['fga']:
            raise ValueError('three-point attempts/makes exceed field goals')
        if 2*result['fgm'] + result['three_made'] + result['ftm'] != result['points']:
            raise ValueError('points do not reconcile with shooting events')
    return result

def stats(t):
    def pct(made, attempted):
        return None if not attempted or made is None else round(100*made/attempted, 3)
    avg = {k: None if t[k] is None else round(t[k]/t['games'],4) for k in ('points','rebounds','assists','steals','blocks')}
    return {'totals':t, 'averages':avg, 'shooting':{
        'fg_pct':pct(t['fgm'],t['fga']), 'three_pct':pct(t['three_made'],t['three_attempted']),
        'ft_pct':pct(t['ftm'],t['fta']), 'ts_pct':pct(t['points'],2*(t['fga']+0.44*t['fta'])),
    }}

POLICY_VERSION = "bdl-minor-discrepancy-v1"
# Do not round away uncertainty, substitute missing values, or change the source
# data. This is an internal release gate, not a public disclaimer or a correction.
def compare_reference(candidate, reference, allow_minor=False):
    changed = {k: {"provider":candidate[k], "reference":reference[k]}
               for k in COUNTS if candidate[k]!=reference[k]}
    if not changed:
        return {"status":"exact", "differences":{}, "reason":None}
    def reject(reason):
        return {"status":"hold", "differences":changed, "reason":reason}
    if not allow_minor:
        return reject("only the approved BALLDONTLIE source gets minor tolerance")
    if any(k in changed for k in ("seasons","games")):
        return reject("career or split appearance coverage differs")
    if len(changed)>2:
        return reject("multiple fields differ; investigate possible coverage issue")
    for k,d in changed.items():
        a,b=d["provider"],d["reference"]
        if a is None or b is None:
            return reject("unavailable value conflicts with a recorded value")
        diff=abs(a-b)
        if diff>2 or diff*100>2*max(a,b):
            return reject("difference exceeds two units or two percent")
        if k in ("points","rebounds","assists","steals","blocks") and diff*20>candidate["games"]:
            return reject("difference changes per-game average by more than 0.05")
    for k,a in stats(candidate)["shooting"].items():
        b=stats(reference)["shooting"][k]
        if (a is None)!=(b is None) or (a is not None and abs(a-b)>0.100000001):
            return reject("derived shooting percentage changes by more than 0.10 percentage points")
    return {"status":"minor", "differences":changed, "reason":"Retain licensed provider value; record this difference internally."}

def validate(players, career, checks, awards, sources):
    errors, ps, cs, vs, ds, aa = defaultdict(list), {}, {}, {}, {}, defaultdict(list)
    def hold(k, msg): errors[k or 'unidentified'].append(msg)
    for s in sources:
        k=s['source_id']
        if k in ds: raise ValueError('duplicate source registry key ' + k)
        ds[k]=s
    for p in players:
        k=p['player_id']
        if k in ps: hold(k,'duplicate player')
        ps[k]=p
        if not KEY.fullmatch(k) or any(not p[f] for f in ('name','position','teams','jerseys','bio')):
            hold(k,'incomplete player identity or bio')
        if not good_url(p['nba_url'],REF['nba']) or not good_url(p['bref_url'],REF['bref']):
            hold(k,'missing NBA.com or Basketball-Reference player link')
    for row in career:
        k,t=row['player_id'],row['split']
        if k not in ps or t not in ('regular','playoffs'): hold(k,'unknown player or invalid split'); continue
        if (k,t) in cs: hold(k,f'{t}: duplicate career row')
        cs[k,t]=row
    for row in checks:
        k,t,ref=row['player_id'],row['split'],row['reference']
        if (k,t) not in cs or ref not in REF: hold(k,'orphan check or unrecognized reference'); continue
        if (k,t,ref) in vs: hold(k,f'{t}: duplicate {ref} check')
        vs[k,t,ref]=row
    seen=set()
    for row in awards:
        k=row['player_id']
        key=(k,row['league'].casefold(),row['award'].casefold(),row['year'])
        if (k not in ps or key in seen or not row['league'] or not row['award']
            or not re.fullmatch(r'(?:18|19|20)\d\d',row['year']) or not good_url(row['evidence_url'])):
            hold(k,'invalid, unsourced or duplicate dated accolade')
        seen.add(key)
        aa[k].append(row)
    out={}
    for k,p in ps.items():
        split={}
        for t in ('regular','playoffs'):
            row=cs.get((k,t))
            if not row: hold(k,f'{t}: missing career row'); continue
            s=ds.get(row['source_id'])
            if (not s or s['review_status']!='approved' or not s['reviewer'] or not s['scope_note']
                or not s['domain'] or not good_url(s['terms_url']) or not good_url(row['source_url'],(s['domain'].lower(),))):
                hold(k,f'{t}: import source not cleared for public reuse')
            try:
                cutoff=iso(row['as_of'])
                if cutoff>date.today(): raise ValueError('future cutoff')
                n=numbers(row)
                if any(v is None for v in n.values()) and not p['coverage_note']:
                    hold(k,f'{t}: unknown historical stats require a coverage note')
            except ValueError as e: hold(k,f'{t}: {e}'); continue
            verified={}
            minor_fields=set()
            allow_minor=bool(s and s['source_id']=='balldontlie' and s['review_status']=='approved'
                and s['reviewer'] and s['domain'].lower()=='balldontlie.io'
                and good_url(row['source_url'],('balldontlie.io',)))
            for ref in REF:
                v=vs.get((k,t,ref))
                if not v or not evidence_url(v['evidence_url'],ref):
                    hold(k,f'{t}: missing {ref} verification'); continue
                try:
                    if not cutoff<=iso(v['checked_on'])<=date.today(): raise ValueError('check date is outside cutoff/today')
                    other=numbers(v,True)
                except ValueError as e: hold(k,f'{t}/{ref}: {e}'); continue
                comparison=compare_reference(n,other,allow_minor)
                if comparison['status']=='hold':
                    hold(k,f"{t}/{ref}: {comparison['reason']} {comparison['differences']}")
                elif comparison['status']=='minor':
                    minor_fields.update(comparison['differences'])
                verified[ref]={'url':v['evidence_url'],'checked_on':v['checked_on'],**comparison}
            if len(minor_fields)>2:
                hold(k,f'{t}: combined references differ across more than two fields')
            split[t]={**stats(n),'as_of':row['as_of'],'source_url':row['source_url'],'source_terms':s['terms_url'] if s else None,'verified_against':verified,
                'verification_policy': POLICY_VERSION,
                'verification_outcome': 'hold' if any(v['status']=='hold' for v in verified.values()) or len(verified)!=2 or len(minor_fields)>2 else 'minor' if minor_fields else 'exact'}
        if not aa[k]: hold(k,'missing dated accolades for this historical roster batch')
        if len(split)==2 and split['playoffs']['totals']['seasons']>split['regular']['totals']['seasons']:
            hold(k,'playoff seasons exceed regular-season career')
        if len(split)==2 and split['playoffs']['as_of']!=split['regular']['as_of']:
            hold(k,'regular and playoff snapshots use different cutoffs')
        out[k]={'player':p,'career':split,'awards':aa[k]}
    return {'dry_run':True,'policy_version':POLICY_VERSION,'eligible':{k:v for k,v in out.items() if k not in errors},'held':dict(errors)}

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('directory',type=Path)
    args=cli.parse_args()
    try:
        rows={kind:table(args.directory,kind) for kind in HEAD}
        if not rows['players']:
            raise ValueError('empty roster batch')
        result=validate(**rows)
    except (OSError,ValueError,csv.Error) as e:
        print(f'Batch rejected: {e}',file=sys.stderr)
        return 2
    print(json.dumps(result,indent=2,ensure_ascii=False))
    return 2 if result['held'] else 0

if __name__=='__main__':
    raise SystemExit(main())
