#!/usr/bin/env python3
"""Local-only Speaking Lab narration planning, production and review."""
import argparse, csv, datetime, hashlib, io, json, os, re, shutil, sqlite3, subprocess, sys, tempfile
from collections import Counter
from decimal import Decimal, InvalidOperation, ROUND_CEILING
from pathlib import Path
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.error import HTTPError

FIELDS = ('id','language','path','revision','state','script')
# C10.1 integration (Claude, Nov 25, 2026): per-request character limits and the provider's published credits per character
# (elevenlabs.io/docs/overview/models; help center "What models do you offer"; elevenlabs.io/pricing/api, checked Nov 25, 2026).
# eleven_turbo_v2_5 is deprecated by the provider and refused for new plans. A profile may estimate more, never less, than the
# published rate. language_code is sent only to models that accept it (the API says it is not supported for multilingual_v2).
MODELS = {'eleven_multilingual_v2':10000,'eleven_flash_v2_5':40000,'eleven_v3':5000,'eleven_v4':100000}
PUBLISHED_RATE = {'eleven_multilingual_v2':Decimal('1'),'eleven_flash_v2_5':Decimal('0.5'),'eleven_v3':Decimal('1'),'eleven_v4':Decimal('1')}
LANGUAGE_CODE_MODELS = {'eleven_flash_v2_5','eleven_v3','eleven_v4'}
PILOT = {'concept:u1-speech-anxiety:c01','concept:u1-speech-anxiety:c04','concept:u1-speech-anxiety:c05','vocab:u1-speech-anxiety:speech-anxiety','pron:u1-speech-anxiety:speech-anxiety','objcheck:w01d4:goal'}
# C10.2 (Claude, Nov 25, 2026): a one-clip probe to measure a model's real charge before a batch (the shortest pilot clip,
# 14 characters in English), and the daily-lesson narration (objectives, success criteria, agenda, exit, journal prompt,
# sentence starters, Stand & Share, step descriptions) from the repository's --daily inventory.
PROBE = ('pron:u1-speech-anxiety:speech-anxiety','en')
DAILY_NS = ('day','journal','stage')
KEY = ('id','language')
class Stop(Exception): pass

def require(ok, msg):
    if not ok: raise Stop(msg)
def canonical(o): return json.dumps(o, ensure_ascii=False, sort_keys=True, separators=(',',':')).encode()
def digest(o): return hashlib.sha256(canonical(o)).hexdigest()
def filehash(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def atomic(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=path.parent)
    try:
        with os.fdopen(fd,'wb') as f: f.write(data); f.flush(); os.fsync(f.fileno())
        os.replace(tmp,path)
    finally:
        if os.path.exists(tmp): os.unlink(tmp)
def write_json(p,o): atomic(p, json.dumps(o,ensure_ascii=False,indent=2).encode()+b'\n')
def csv_bytes(rows,fields):
    s=io.StringIO(newline=''); w=csv.DictWriter(s,fieldnames=fields,extrasaction='ignore'); w.writeheader(); w.writerows(rows); return s.getvalue().encode('utf-8-sig')
def parse_inventory(text):
    reader=csv.DictReader(io.StringIO(text.lstrip('\ufeff'))); require(reader.fieldnames==list(FIELDS),'Unexpected inventory schema')
    result=[]; keys=set(); paths=set()
    for r in reader:
        require(None not in r and all(isinstance(r.get(k),str) for k in FIELDS),'Malformed CSV row')
        parts=r['id'].split(':'); lang=r['language']
        require(len(parts)>=3 and all(re.fullmatch('[a-z0-9][a-z0-9._-]*',p) and p not in ('.','..') for p in parts),'Invalid narration ID')
        require(lang in ('en','es'),'Unexpected language')
        expected='site/media/narration/'+'/'.join(parts)+'.'+lang+'.mp3'
        require(r['path']==expected,'Path does not match narration ID: '+r['id'])
        require(re.fullmatch('[a-f0-9]{8}',r['revision']) is not None,'Invalid script revision')
        require(bool(r['script'].strip()) and not re.search(r'\b(?:TEMPORARY|PLACEHOLDER)\b',r['script'],re.I),'Blank or placeholder script')
        k=tuple(r[f] for f in KEY); require(k not in keys and expected not in paths,'Duplicate narration ID or path'); keys.add(k); paths.add(expected)
        result.append({f:r[f] for f in FIELDS if f!='state'})
    require(result,'Empty inventory'); return result

def inventory(path): return parse_inventory(path.read_text(encoding='utf-8-sig'))
def fresh_inventory(repo):
    repo=Path(repo).resolve(); tool=repo/'tests/tools/learn-validate.mjs'; require(tool.is_file(),'Repository validator not found')  # resolved: a relative --repo used to break with cwd=repo
    try:
        p=subprocess.run(['node',str(tool),'--scripts'],cwd=repo,capture_output=True,check=True,timeout=120)
        d=subprocess.run(['node',str(tool),'--scripts','--daily'],cwd=repo,capture_output=True,check=True,timeout=120)
    except (subprocess.SubprocessError,OSError): raise Stop('Could not regenerate repository inventory; no production allowed')
    # C10.2: lesson narration plus daily-lesson narration (separate lists in the repository; one inventory here).
    return parse_inventory(p.stdout.decode('utf-8')+d.stdout.decode('utf-8').split('\n',1)[1])
def inventory_digest(rows): return digest(sorted(rows,key=lambda r:(r['id'],r['language'])))
def profile(path): return validate_profile(json.loads(path.read_text()))
def validate_profile(p):
    p=json.loads(json.dumps(p)); req={'model_id','output_format','voices','voice_settings','estimated_credits_per_character'}
    # C10.3: optional labels: voice_names and settings_id per language (the narrators and settings recorded in the manifest).
    require(isinstance(p,dict) and req<=set(p)<=req|{'voice_names','settings_id'},'Invalid profile keys')
    for k in ('voice_names','settings_id'):
        if k in p: require(isinstance(p[k],dict) and set(p[k])=={'en','es'} and all(isinstance(v,str) and 0<len(v)<=100 for v in p[k].values()),'Invalid '+k)
    if 'settings_id' in p: require(all(re.fullmatch('[a-z]{2}-[0-9a-z-]{1,40}',v) for v in p['settings_id'].values()),'settings_id: like en-2026-11-26')
    require(p['model_id']!='eleven_turbo_v2_5','eleven_turbo_v2_5 is deprecated by the provider; choose eleven_flash_v2_5')
    require(p['model_id'] in MODELS and p['output_format']=='mp3_44100_128','Unsupported model or output format')
    require(set(p['voices'])=={'en','es'} and set(p['estimated_credits_per_character'])=={'en','es'},'Both languages required')
    for lang in ('en','es'):
        require(isinstance(p['voices'][lang],str) and (not p['voices'][lang] or re.fullmatch('[A-Za-z0-9_-]{1,100}',p['voices'][lang])),'Invalid voice ID')
        try: rate=Decimal(str(p['estimated_credits_per_character'][lang])); require(rate.is_finite() and rate>0,'Positive finite credit estimate required')
        except InvalidOperation: raise Stop('Invalid credit rate')
        require(rate>=PUBLISHED_RATE[p['model_id']],'Credit estimate below the published rate for '+p['model_id']+' ('+str(PUBLISHED_RATE[p['model_id']])+' per character)')
        p['estimated_credits_per_character'][lang]=str(rate)
    vs=p['voice_settings']
    # C10.3: one set for both languages, or one per narrator: {"en": {...}, "es": {...}}.
    sets=[vs['en'],vs['es']] if isinstance(vs,dict) and set(vs)=={'en','es'} else [vs]
    for one in sets:
        require(isinstance(one,dict) and set(one)<= {'stability','similarity_boost','style','use_speaker_boost','speed'},'Unknown voice settings')
        for k,v in one.items():
            if k=='use_speaker_boost': require(type(v) is bool,'Speaker boost must be boolean')
            else: require(type(v) in (int,float) and ((0.7<=v<=1.2) if k=='speed' else (0<=v<=1)), 'Invalid voice setting: '+k)
    return p
def settings_for(p,lang):
    vs=p['voice_settings']; return vs[lang] if set(vs)=={'en','es'} else vs

def estimate(row,p): return int((Decimal(len(row['script']))*Decimal(p['estimated_credits_per_character'][row['language']])).to_integral_value(rounding=ROUND_CEILING))
def fingerprint(row,p):
    return digest({'row':row,'voice':p['voices'][row['language']],'model':p['model_id'],'format':p['output_format'],'settings':settings_for(p,row['language'])})
UNIT_WEEKS={'u1':(1,2),'u2':(3,5),'u3':(6,8),'u4':(9,10),'u5':(11,12),'u6':(13,16)}
def journal_units():
    """C10.3: journal id -> unit, from the repository's journals.json (the toolkit lives in the repository)."""
    f=Path(__file__).resolve().parents[2]/'site/data/journals.json'
    require(f.is_file(),'journals.json not found next to the toolkit: unit scopes for daily narration need the repository')
    return {j['id']:'u'+str(j['unit']) for j in json.loads(f.read_text(encoding='utf-8'))['journals']}
def eligible_unit(r,u):
    parts=r['id'].split(':')
    if parts[0] in DAILY_NS: return False
    if parts[0]=='objcheck':
        m=re.fullmatch(r'w(\d\d)d[1-5]',parts[1]); week=int(m.group(1)) if m else 0
        return UNIT_WEEKS[u][0]<=week<=UNIT_WEEKS[u][1]
    return parts[1].startswith(u+'-')
def daily_unit(r,u):
    """Daily-lesson narration for one unit: the planned days in its weeks, its journals, and (with Unit 1, recorded
    first) the step descriptions every lesson shares."""
    require(u in UNIT_WEEKS,'Unknown unit '+u)
    parts=r['id'].split(':')
    if parts[0]=='day':
        week=int(parts[1][1:3]); return UNIT_WEEKS[u][0]<=week<=UNIT_WEEKS[u][1]
    if parts[0]=='journal': return journal_units().get(parts[1])==u
    if parts[0]=='stage': return u=='u1'
    return False
def select(rows, scope, lang):
    def eligible(r):
        i=r['id']; parts=i.split(':')
        if scope=='pilot': return i in PILOT
        if scope=='pilot-probe': return (i,r['language'])==PROBE
        if scope=='daily': return parts[0] in DAILY_NS
        m=re.fullmatch('(u[1-6])-all',scope)
        if m:  # C10.3: a whole unit: its lessons and goal checks, plus that unit's daily-lesson narration
            return eligible_unit(r,m.group(1)) or daily_unit(r,m.group(1))
        if scope.startswith('daily-'):
            return daily_unit(r,scope[6:])
        if parts[0] in DAILY_NS: return False  # daily narration is planned only with --scope daily, daily-uN or uN-all
        if scope=='core': return (parts[0]=='objcheck' and re.fullmatch('w(0[1-9]|1[0-6])d[1-5]',parts[1])) or re.match(r'u[1-6]-',parts[1])
        if scope=='extended': return parts[1].startswith('x-')
        if re.fullmatch('u[1-6]',scope): return eligible_unit(r,scope)
        return parts[1]==scope
    chosen=[r for r in rows if eligible(r) and (lang=='both' or r['language']==lang)]
    priority={'concept':0,'vocab':1,'pron':2,'check':3,'objcheck':4,'stage':5,'day':6,'journal':7}
    return sorted(chosen,key=lambda r:(priority.get(r['id'].split(':')[0],5),r['id'],r['language']))
def make_plan(rows,p,scope,lang):
    p=validate_profile(p)
    chosen=select(rows,scope,lang); require(chosen,'No matching items')
    require(all(len(r['script'])<=MODELS[p['model_id']] for r in chosen),'Script exceeds model limit')
    return {'schema':1,'inventory_sha256':inventory_digest(rows),'scope':scope,'language':lang,'profile':p,'items':[dict(r,key=fingerprint(r,p),estimated_credits=estimate(r,p)) for r in chosen]}
def load_plan(path):
    plan=json.loads(path.read_text()); require(plan.get('schema')==1,'Unsupported plan'); return plan

def verify_plan(plan,repo):
    require(validate_profile(plan['profile'])==plan['profile'],'Invalid profile in plan')
    rows=fresh_inventory(repo); require(inventory_digest(rows)==plan['inventory_sha256'],'Inventory changed; regenerate plan and review exact scripts')
    # Reconstruct every field, including the selected set and cost estimate.
    require(make_plan(rows,plan['profile'],plan['scope'],plan['language'])==plan,'Plan altered or invalid')
    return rows

def outside_repo(path,repo): require(not path.resolve().is_relative_to(repo.resolve()),'Workspace/output must be outside repository')
def connect(work):
    work.mkdir(parents=True,exist_ok=True); db=sqlite3.connect(work/'ledger.sqlite',timeout=10)
    db.execute('PRAGMA synchronous=FULL'); db.execute('CREATE TABLE IF NOT EXISTS attempts (n INTEGER PRIMARY KEY, key TEXT NOT NULL, plan TEXT NOT NULL, id TEXT NOT NULL, lang TEXT NOT NULL, cost INTEGER NOT NULL, status TEXT NOT NULL, sha TEXT, note TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP)')
    # C10.1 integration: authorized allocations, one row per instructor authorization (for example each monthly allowance),
    # with the provider balance the operator verified. The workspace cap is their sum; it only ever grows by authorization.
    db.execute('CREATE TABLE IF NOT EXISTS allocations (n INTEGER PRIMARY KEY, credits INTEGER NOT NULL CHECK (credits > 0), verified_balance INTEGER NOT NULL, period TEXT NOT NULL, authorized_by TEXT NOT NULL, note TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP)')
    # C10.2: provider balances the operator read from the ElevenLabs account after a run (never fetched by this tool).
    db.execute('CREATE TABLE IF NOT EXISTS reconciliations (n INTEGER PRIMARY KEY, period TEXT NOT NULL, balance INTEGER NOT NULL CHECK (balance >= 0), note TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP)')
    db.commit(); return db
def observed(db):
    """C10.2: credits the provider actually charged, as far as the operator's readings show: for each period with an
    allocation and a reconciliation, the balance verified at the period's first allocation minus the latest balance read.
    Other use of the same account in that period also counts (conservative)."""
    total=0
    for (period,) in db.execute('SELECT DISTINCT period FROM reconciliations').fetchall():
        a=db.execute('SELECT verified_balance FROM allocations WHERE period=? ORDER BY n LIMIT 1',(period,)).fetchone()
        r=db.execute('SELECT balance FROM reconciliations WHERE period=? ORDER BY n DESC LIMIT 1',(period,)).fetchone()
        if a and r: total+=max(0,a[0]-r[0])
    return total
def authorized(db): return db.execute('SELECT COALESCE(SUM(credits),0) FROM allocations').fetchone()[0]

def current(db,key): return db.execute('SELECT n,status,sha FROM attempts WHERE key=? ORDER BY n DESC LIMIT 1',(key,)).fetchone()
def spent(db): return db.execute('SELECT COALESCE(SUM(cost),0) FROM attempts').fetchone()[0]
def audio_path(work,key): require(re.fullmatch('[0-9a-f]{64}',key),'Invalid asset key'); return work/'audio'/f'{key}.mp3'
def checked_audio(path):
    require(path.is_file() and path.stat().st_size>128,'Audio missing or empty')
    try:
        r=subprocess.run(['ffprobe','-v','error','-show_entries','format=format_name,duration:stream=codec_name,codec_type','-of','json',str(path)],capture_output=True,check=True,timeout=30)
        d=json.loads(r.stdout); require('mp3' in d['format']['format_name'] and float(d['format']['duration'])>0 and any(s.get('codec_name')=='mp3' and s.get('codec_type')=='audio' for s in d['streams']),'Not valid MP3 audio')
        subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(path),'-f','null','-'],capture_output=True,check=True,timeout=60)
    except (OSError,subprocess.SubprocessError,KeyError,ValueError): raise Stop('Audio validation failed (install ffmpeg and ffprobe)')
    return filehash(path)

def fetch_audio(item,p,api_key):
    from urllib.parse import quote
    url='https://api.elevenlabs.io/v1/text-to-speech/'+quote(p['voices'][item['language']],safe='')+'?output_format='+p['output_format']
    data={'text':item['script'],'model_id':p['model_id'],'voice_settings':settings_for(p,item['language'])}
    if p['model_id'] in LANGUAGE_CODE_MODELS: data['language_code']=item['language']
    req=Request(url,data=json.dumps(data,ensure_ascii=False).encode(),headers={'xi-api-key':api_key,'Content-Type':'application/json','Accept':'audio/mpeg'},method='POST')
    # No automatic retry: a timeout may already have incurred a charge.
    class NoRedirect(HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            return None
    with build_opener(NoRedirect()).open(req,timeout=120) as resp:
        require(resp.headers.get_content_type() in ('audio/mpeg','audio/mp3','application/octet-stream'),'Unexpected provider response type')
        audio=resp.read(20_000_001); require(len(audio)<=20_000_000,'Response exceeded safe size'); return audio

def check_repo_recordings(plan,work,db,repo):
    manifest=json.loads((repo/'site/data/narration.json').read_text())
    require(manifest.get('schema')==1 and isinstance(manifest.get('items'),dict),'Unsupported narration manifest')
    for i in plan['items']:
        entry=manifest['items'].get(i['id'],{}).get(i['language'],{})
        target=repo/i['path']
        if entry.get('present') or target.exists():
            prior=current(db,i['key']); local=audio_path(work,i['key'])
            require(prior and prior[1]=='recorded' and target.is_file() and local.is_file() and filehash(target)==prior[2]==filehash(local) and entry.get('rev')==i['revision'], 'Existing repository recording not reconciled with this workspace: '+i['id']+' '+i['language']+'; do not regenerate automatically')

def run_batch(plan,work,db,budget,api_key,fetch=fetch_audio,require_allocation=False):
    ph=digest(plan); p=plan['profile']; require(budget>0,'Positive workspace estimated-credit cap required')
    if require_allocation: require(budget<=authorized(db),f'Cap {budget} exceeds the authorized allocations recorded in this ledger ({authorized(db)}); record an authorization first')
    # C10.2: when the provider charged more than this ledger estimated, the estimates are wrong (for example a model billed
    # above its published rate). Stop until the plan is remade with a higher rate in the profile.
    require(observed(db)<=spent(db),f'The account shows {observed(db)} credits used but this ledger estimated {spent(db)}: the real rate is higher than the profile; re-plan with a higher estimated_credits_per_character before any further request')
    require(all(p['voices'][i['language']] for i in plan['items']),'Choose explicit voice IDs first')
    require(shutil.which('ffprobe') and shutil.which('ffmpeg'),'Install ffmpeg/ffprobe before paid production')
    for i in plan['items']:
        dest=audio_path(work,i['key']); db.execute('BEGIN IMMEDIATE')
        prior=current(db,i['key'])
        if prior and prior[1]=='recorded':
            db.commit(); require(dest.exists() and filehash(dest)==prior[2],'Previously recorded file missing/changed; investigate before retry'); continue
        if prior and prior[1]!='retry-authorized':
            db.rollback(); raise Stop(f'Unresolved attempt {prior[0]} for {i["id"]} {i["language"]}; reconcile provider billing before retry')
        if spent(db)+i['estimated_credits']>budget:
            db.rollback(); raise Stop('Estimated workspace credit cap reached; no further request sent')
        cursor=db.execute('INSERT INTO attempts(key,plan,id,lang,cost,status) VALUES(?,?,?,?,?,?)',(i['key'],ph,i['id'],i['language'],i['estimated_credits'],'in-flight')); n=cursor.lastrowid; db.commit()
        try:
            atomic(dest,fetch(i,p,api_key)); sha=checked_audio(dest)
            db.execute('UPDATE attempts SET status=?,sha=? WHERE n=?',('recorded',sha,n)); db.commit()
        except BaseException as e:
            # No provider error bodies or secrets are written to disk.
            note=type(e).__name__+(' '+str(e.code) if isinstance(e,HTTPError) else '')  # status code only, never the body
            db.execute('UPDATE attempts SET status=?,note=? WHERE n=?',('uncertain',note,n)); db.commit()
            raise Stop(f'Attempt {n} stopped ({type(e).__name__}); possible charge; no automatic retry') from None
        print(f'Recorded {i["id"]} {i["language"]}; reserved estimated credits: {spent(db)}',flush=True)

def review_rows(plan,work,db):
    rows=[]
    for i in plan['items']:
        prior=current(db,i['key']); path=audio_path(work,i['key'])
        if prior and prior[1]=='recorded' and path.is_file() and filehash(path)==prior[2]:
            rows.append(dict(i,audio_sha256=prior[2],local_audio=str(path),approved='',reviewer='',notes=''))
    return rows

def approved_rows(plan,review,work,db):
    items={i['key']:i for i in plan['items']}; result=[]; seen=set()
    for r in csv.DictReader(io.StringIO(review.read_text(encoding='utf-8-sig'))):
        if r.get('approved','').strip().lower()!='yes': continue
        k=r.get('key'); require(k in items and k not in seen,'Unknown or duplicate approved item'); seen.add(k); i=items[k]
        require(r.get('reviewer','').strip(),'Reviewer required for each approved recording')
        require(all(r.get(f)==i[f] for f in ('id','language','revision','script')),'Review sheet does not match exact script')
        prior=current(db,k); require(prior and prior[1]=='recorded' and r.get('audio_sha256')==prior[2],'Review does not match recorded audio')
        path=audio_path(work,k); require(checked_audio(path)==prior[2],'Recording changed since review'); result.append((i,path,r))
    require(result,'No individually approved recordings'); return result

def export_overlay(plan,review,work,db,repo,out):
    approved=approved_rows(plan,review,work,db)
    manifest=json.loads((repo/'site/data/narration.json').read_text()); require(manifest.get('schema')==1 and isinstance(manifest.get('items'),dict),'Unsupported narration manifest')
    require(not out.exists(),'Export directory must not already exist')
    prof=plan['profile']; prod=manifest.get('production')
    if prod:  # C10.3: instructional narration only in the approved narrators' voices, model and settings
        require(prof['model_id']==prod['model'],'The plan\'s model is not the approved production model '+prod['model'])
        for lg in ('en','es'):
            nar=prod['narrators'][lg]
            require(prof['voices'][lg]==nar['voice'],f'The plan\'s {lg} voice is not the approved narrator ({nar["name"]}); reserved voices are not for instructional narration')
            require(prof.get('settings_id',{}).get(lg)==nar['settings'] and settings_for(prof,lg)==prod['settings'][nar['settings']],f'The plan\'s {lg} voice settings are not the approved set {nar["settings"]}')
    today=datetime.date.today().isoformat()
    for i,path,r in approved:
        existing=manifest['items'].get(i['id'],{}).get(i['language'],{}); target=repo/i['path']
        require(not target.exists() or filehash(target)==r['audio_sha256'],'Existing repository audio differs; resolve manually')
        require(not existing.get('present') or (target.is_file() and existing.get('rev')==i['revision']),'Existing manifest recording conflict; resolve manually')
    out.mkdir(parents=True)
    for i,path,r in approved:
        dest=out/i['path']; atomic(dest,path.read_bytes())
        # C10.3: the manifest records who, how and what it cost: voice, model, settings id, characters and estimated credits.
        manifest['items'].setdefault(i['id'],{})[i['language']]={'present':True,'reviewed':True,'rev':i['revision'],'voice':prof['voices'][i['language']],'model':prof['model_id'],
            'settings':prof.get('settings_id',{}).get(i['language']) or 'unnamed','chars':len(i['script']),'credits':i['estimated_credits'],'recorded':today}
    write_json(out/'site/data/narration.json',manifest)
    atomic(out/'review-audit.csv',csv_bytes([dict(i,audio_sha256=r['audio_sha256'],reviewer=r['reviewer'],notes=r.get('notes','')) for i,path,r in approved],['id','language','revision','key','audio_sha256','reviewer','notes']))
    print(f'Exported {len(approved)} reviewed recordings; repo unchanged. Claude must merge/validate against current build.')

def pilot_pack(plan,work,db,out,label):
    """C10.2: copy a plan's recorded, verified files into OUT/LABEL/ with readable names for the private comparison page
    (for listening only: not an approval, never an export to the repository)."""
    require(re.fullmatch('[a-z0-9][a-z0-9-]{0,40}',label),'Label: lowercase letters, digits and hyphens')
    dest=out/label; require(not dest.exists(),'Pack folder already exists; choose a new label or folder')
    rows=[]
    for i in plan['items']:
        prior=current(db,i['key']); src=audio_path(work,i['key'])
        if not (prior and prior[1]=='recorded'): continue
        require(checked_audio(src)==prior[2],'Recording changed since it was made: '+i['id'])
        name=i['id'].replace(':','__')+'.'+i['language']+'.mp3'; atomic(dest/name,src.read_bytes())
        rows.append({'file':name,'id':i['id'],'language':i['language'],'revision':i['revision'],'model':plan['profile']['model_id'],'voice':plan['profile']['voices'][i['language']],'estimated_credits':i['estimated_credits'],'sha256':prior[2],'script':i['script']})
    require(rows,'Nothing recorded for this plan yet')
    write_json(dest/'pack.json',{'schema':1,'label':label,'model':plan['profile']['model_id'],'items':rows})
    print(f'Packed {len(rows)} recordings in {dest}. Open the comparison page and choose this folder.')

def main():
    ap=argparse.ArgumentParser(description=__doc__); sub=ap.add_subparsers(dest='cmd',required=True)
    a=sub.add_parser('plan'); src=a.add_mutually_exclusive_group(required=True); src.add_argument('--inventory',type=Path); src.add_argument('--repo',type=Path); a.add_argument('--profile',type=Path,required=True); a.add_argument('--scope',default='pilot'); a.add_argument('--language',choices=['en','es','both'],default='both'); a.add_argument('--out',type=Path,required=True)
    for name in ('generate','review','export'):
        a=sub.add_parser(name); a.add_argument('--plan',type=Path,required=True); a.add_argument('--work',type=Path,required=True)
        if name in ('generate','export'): a.add_argument('--repo',type=Path,required=True)
        if name=='generate': a.add_argument('--authorize-plan',required=True); a.add_argument('--max-estimated-credits',type=int,required=True); a.add_argument('--confirm-reviewed-scripts-and-billing',action='store_true')
        else: a.add_argument('--out',type=Path,required=True)
        if name=='export': a.add_argument('--review',type=Path,required=True)
    a=sub.add_parser('status'); a.add_argument('--work',type=Path,required=True)
    a=sub.add_parser('authorize-allocation'); a.add_argument('--work',type=Path,required=True); a.add_argument('--credits',type=int,required=True); a.add_argument('--verified-balance',type=int,required=True); a.add_argument('--period',required=True); a.add_argument('--authorized-by',required=True); a.add_argument('--note',default=''); a.add_argument('--confirm-instructor-authorization',action='store_true')
    a=sub.add_parser('reconcile'); a.add_argument('--work',type=Path,required=True); a.add_argument('--period',required=True); a.add_argument('--balance',type=int,required=True,help='credits remaining, read from the ElevenLabs account'); a.add_argument('--note',default='')
    a=sub.add_parser('pilot-pack'); a.add_argument('--plan',type=Path,required=True); a.add_argument('--work',type=Path,required=True); a.add_argument('--out',type=Path,required=True); a.add_argument('--label',required=True)
    a=sub.add_parser('authorize-rerecord'); a.add_argument('--work',type=Path,required=True); a.add_argument('--attempt',type=int,required=True); a.add_argument('--reason',required=True); a.add_argument('--confirm-rejected-audio',action='store_true')
    a=sub.add_parser('authorize-retry'); a.add_argument('--work',type=Path,required=True); a.add_argument('--attempt',type=int,required=True); a.add_argument('--reason',required=True); a.add_argument('--confirm-provider-reconciled',action='store_true')
    args=ap.parse_args()
    if args.cmd=='plan':
        if args.repo: outside_repo(args.out,args.repo)
        rows=inventory(args.inventory) if args.inventory else fresh_inventory(args.repo); p=profile(args.profile); plan=make_plan(rows,p,args.scope,args.language)
        require(not args.out.exists(),'Plan output directory already exists'); args.out.mkdir(parents=True)
        write_json(args.out/'plan.json',plan); atomic(args.out/'script-review.csv',csv_bytes(plan['items'],['id','language','revision','path','estimated_credits','script']))
        print(json.dumps({'items':len(plan['items']),'characters':sum(len(i['script']) for i in plan['items']),'estimated_credits':sum(i['estimated_credits'] for i in plan['items']),'languages':Counter(i['language'] for i in plan['items']),'authorize_plan':digest(plan)},indent=2)); return
    if args.cmd in ('generate','export'):
        outside_repo(args.work,args.repo); outside_repo(args.plan,args.repo)
        if args.cmd=='export': outside_repo(args.out,args.repo); outside_repo(args.review,args.repo)
    with connect(args.work) as db:
        if args.cmd=='status':
            print(json.dumps({'authorized_estimated_credits':authorized(db),'reserved_estimated_credits':spent(db),'observed_provider_credits':observed(db),'reconciliations':db.execute('SELECT n,period,balance,note,created FROM reconciliations ORDER BY n').fetchall(),'allocations':db.execute('SELECT n,credits,verified_balance,period,authorized_by,note,created FROM allocations ORDER BY n').fetchall(),'attempts':db.execute('SELECT n,id,lang,cost,status,note FROM attempts ORDER BY n').fetchall()},indent=2)); return
        if args.cmd=='reconcile':
            require(db.execute('SELECT 1 FROM allocations WHERE period=?',(args.period,)).fetchone(),'Record the period\'s allocation (with its verified balance) first')
            db.execute('INSERT INTO reconciliations(period,balance,note) VALUES(?,?,?)',(args.period,args.balance,args.note)); db.commit()
            o,r=observed(db),spent(db); print(f'Recorded balance {args.balance}. Account use since authorization: {o}; this ledger estimated {r}.'+(' The real charge is HIGHER than estimated: generation is blocked until you re-plan with a higher rate.' if o>r else '')); return
        if args.cmd=='pilot-pack': pilot_pack(load_plan(args.plan),args.work,db,args.out,args.label); return
        if args.cmd=='authorize-allocation':
            require(args.confirm_instructor_authorization and args.authorized_by.strip() and args.credits>0,'Explicit instructor authorization, name and positive credits required')
            require(args.verified_balance>=args.credits,'The verified provider balance must cover the new allocation')
            db.execute('INSERT INTO allocations(credits,verified_balance,period,authorized_by,note) VALUES(?,?,?,?,?)',(args.credits,args.verified_balance,args.period,args.authorized_by,args.note)); db.commit()
            print(f'Recorded allocation; authorized total {authorized(db)}; reserved so far {spent(db)}. This is not a provider-side limit.'); return
        if args.cmd=='authorize-rerecord':
            require(args.confirm_rejected_audio and args.reason.strip(),'Explicit audio rejection and reason required')
            db.execute('BEGIN IMMEDIATE'); row=db.execute('SELECT key,status FROM attempts WHERE n=?',(args.attempt,)).fetchone()
            require(row and row[1]=='recorded' and current(db,row[0])[0]==args.attempt,'Attempt not eligible for re-record')
            src=audio_path(args.work,row[0]); require(src.is_file(),'Missing original recording')
            dest=args.work/'rejected'/f'{args.attempt}-{row[0]}.mp3'; require(not dest.exists(),'Rejected audio backup exists'); atomic(dest,src.read_bytes())
            db.execute('UPDATE attempts SET status=?,note=? WHERE n=?',('retry-authorized',args.reason,args.attempt)); db.commit(); print('Re-record authorized; old audio archived and original estimated charge retained. Review replacement before export.'); return
        if args.cmd=='authorize-retry':
            require(args.confirm_provider_reconciled and args.reason.strip(),'Explicit billing reconciliation and reason required')
            db.execute('BEGIN IMMEDIATE'); row=db.execute('SELECT key,status FROM attempts WHERE n=?',(args.attempt,)).fetchone()
            require(row and row[1] in ('uncertain','in-flight') and current(db,row[0])[0]==args.attempt,'Attempt not eligible for retry')
            db.execute('UPDATE attempts SET status=?,note=? WHERE n=?',('retry-authorized',args.reason,args.attempt)); db.commit(); print('Retry authorized; original cost reservation remains. Ensure no production process is still running.'); return
        plan=load_plan(args.plan)
        if args.cmd=='generate':
            require(args.confirm_reviewed_scripts_and_billing and args.authorize_plan==digest(plan),'Exact plan digest and explicit script/billing approval required')
            verify_plan(plan,args.repo); check_repo_recordings(plan,args.work,db,args.repo); api_key=os.environ.get('ELEVENLABS_API_KEY'); require(api_key,'Set ELEVENLABS_API_KEY locally (never in repository)')
            run_batch(plan,args.work,db,args.max_estimated_credits,api_key,require_allocation=True)
        elif args.cmd=='review':
            require(not args.out.exists(),'Review sheet already exists; choose a new filename')
            atomic(args.out,csv_bytes(review_rows(plan,args.work,db),['id','language','revision','key','audio_sha256','local_audio','script','approved','reviewer','notes'])); print('Listen to each file, then set approved=yes and reviewer. No automatic approval.')
        elif args.cmd=='export': verify_plan(plan,args.repo); export_overlay(plan,args.review,args.work,db,args.repo,args.out)

if __name__=='__main__':
    try: main()
    except (Stop,OSError,ValueError,KeyError,sqlite3.Error) as e: print('STOP: '+str(e),file=sys.stderr); sys.exit(2)
