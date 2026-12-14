"""Private stage of the existing run-scan pipeline; no separate scanner schedule.
Accepted results and live evidence share the same active SQLite database.
The gzipped database remains the accepted-data distribution/backup snapshot.
"""
import contextlib,datetime,fcntl,gzip,hashlib,re,importlib.util,json,os,pathlib,shutil,sqlite3,tempfile,threading,time,unicodedata
HERE=pathlib.Path(__file__).parent

def load(name,file):
 s=importlib.util.spec_from_file_location(name,HERE/file);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
L=load('feed_sources','live-bouts.py');S=load('feed_database','shared-database.py');INDEX=load('feed_index','competition-index.py')
ACTIVE='.private-shared.sqlite'
def fold(value):return ' '.join(unicodedata.normalize('NFKC',str(value)).casefold().split())
def person_fold(value):
 value=fold(value)
 if len(value.split())>=2:value=re.sub(r'\s*[1-9]\d*\s*$','',value)
 return re.sub(r'(?<=[^\W\d_])[-‐‑‒–—−](?=[^\W\d_])','',value)
class Collector:
 reader_source_url=staticmethod(L.source_url)
 parse_numbered=staticmethod(L.parse_list)
 def evidence_database(self):return S.connection(self.root)
 def __init__(self,root,reader=None):self.root=pathlib.Path(root);self.reader=reader or L.Reader();self.lock=threading.RLock();self.scan_depth=0
 @contextlib.contextmanager
 def scan_guard(self):
  with self.lock:
   if self.scan_depth:
    yield;return
   fd=os.open(str(self.root/'.private-source.lock'),os.O_CREAT|os.O_RDWR|os.O_NOFOLLOW,0o600)
   try:
    fcntl.flock(fd,fcntl.LOCK_EX);self.scan_depth=1;self.hydrated=False;yield
   finally:self.scan_depth=0;fcntl.flock(fd,fcntl.LOCK_UN);os.close(fd)
 def archive_sources(self,db):
  for url,until in getattr(self.reader,'retry_until',{}).items():
   if until>time.monotonic():db.execute('insert or replace into live_source_failures values (?,?)',(url,(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(seconds=until-time.monotonic())).isoformat()))
  for url,(_,html,checked) in getattr(self.reader,'cache',{}).items():
   raw=html.encode('utf-8');digest=hashlib.sha256(raw).hexdigest();ident='live-source-'+hashlib.sha256((url+'|'+digest).encode()).hexdigest()
   db.execute('insert or ignore into source_blobs values (?,?)',(digest,gzip.compress(raw,mtime=0)));db.execute('insert or ignore into source_versions values (?,?,?,?)',(ident,url,digest,checked));db.execute('insert or replace into live_source_cache values (?,?,?)',(url,digest,checked))
 @contextlib.contextmanager
 def database(self):
  with self.lock:
   fd=os.open(str(self.root/'.private-shared.lock'),os.O_CREAT|os.O_RDWR|os.O_NOFOLLOW,0o600)
   try:
    fcntl.flock(fd,fcntl.LOCK_EX);active=self.root/ACTIVE;source=self.root/S.NAME
    if active.is_symlink():raise ValueError('Tietokantaviite ei kelpaa')
    previous={}
    if active.exists() and active.stat().st_mtime_ns<=source.stat().st_mtime_ns:
     with sqlite3.connect(active)as old:
      if old.execute("select 1 from sqlite_master where name='live_documents'").fetchone():
       for table in ['source_blobs','source_versions','live_documents','live_source_cache','live_competitions','live_participants','live_matches','live_review','live_refresh','live_match_details','live_source_failures']:
        if not old.execute("select 1 from sqlite_master where name=?",(table,)).fetchone():continue
        query='select * from '+table
        if table=='source_versions':query+=" where id like 'live-source-%'"
        if table=='source_blobs':query+=" where sha256 in (select sha256 from source_versions where id like 'live-source-%')"
        previous[table]=old.execute(query).fetchall()
    if not active.exists() or active.stat().st_mtime_ns<=source.stat().st_mtime_ns:
     original=S.cached_database(self.root,prefer_active=False)
     with tempfile.NamedTemporaryFile(dir=self.root,prefix='.private-shared-',delete=False)as stream:
      temporary=pathlib.Path(stream.name)
      with open(original,'rb')as incoming:shutil.copyfileobj(incoming,stream)
      stream.flush();os.fsync(stream.fileno())
     temporary.replace(active);active.chmod(0o600)
    db=sqlite3.connect(active);db.execute('pragma foreign_keys=on');db.create_function('paini_fold',1,fold);db.create_function('paini_person',1,person_fold)
    db.executescript('''
    create table if not exists source_blobs(sha256 text primary key,content_gzip blob not null);
    create table if not exists source_versions(id text primary key,source text not null,sha256 text references source_blobs(sha256),fetched_at text);
    create table if not exists live_source_cache(source text primary key,sha256 text references source_blobs(sha256),checked_at text);
    create table if not exists live_source_failures(source text primary key,retry_at text);
    create table if not exists live_documents(id text primary key,payload text not null);
    create table if not exists live_competitions(id text primary key,title text,date text,source text,registration_count integer,checked_at text,state text);
    create table if not exists live_participants(id text primary key,competition_id text references live_competitions(id),name text,club text,category text,weight text,athlete_id text references athletes(id),source text);
    create table if not exists live_matches(id text primary key,competition_id text references live_competitions(id),number integer,red text,blue text,state text,winner text,result text,points text,source text);
    create table if not exists live_review(id text primary key,competition_id text,reason text,accepted text,proposed text,created_at text);
    create table if not exists live_refresh(competition_id text,kind text,checked_at text,interval_seconds integer,stale integer,primary key(competition_id,kind));
    create table if not exists live_match_details(id text primary key,competition_id text,category text,weight text,mat text,estimated_start text,red_athlete_id text,blue_athlete_id text,result_state text,payload text);
    ''')
    for table,rows in previous.items():
     if rows:db.executemany('insert or ignore into '+table+' values ('+','.join(['?']*len(rows[0]))+')',rows)
    try:yield db;db.commit()
    except BaseException:db.rollback();raise
    finally:db.close()
   finally:fcntl.flock(fd,fcntl.LOCK_UN);os.close(fd)
 def stored(self,key):
  with self.database()as db:
   row=db.execute('select payload from live_documents where id=?',(key,)).fetchone();return json.loads(row[0]) if row else None
 def hydrate(self):
  if getattr(self,'hydrated',False):return
  with self.database()as db:
   for url,until in db.execute('select source,retry_at from live_source_failures'):
    try:self.reader.retry_until[url]=time.monotonic()+max(0,(datetime.datetime.fromisoformat(until)-datetime.datetime.now(datetime.timezone.utc)).total_seconds())
    except (ValueError,TypeError,AttributeError):continue
   for url,content,checked in db.execute("select v.source,b.content_gzip,v.checked_at from live_source_cache v join source_blobs b on b.sha256=v.sha256 order by v.checked_at"):
    try:
     age=max(0,datetime.datetime.now(datetime.timezone.utc).timestamp()-datetime.datetime.fromisoformat(checked).timestamp());self.reader.cache[url]=(time.monotonic()-age,gzip.decompress(content).decode('utf-8'),checked)
    except (ValueError,TypeError,AttributeError):continue
  self.hydrated=True
 def catalog(self):
  with self.scan_guard():return self._catalog()
 def view(self,key=''):
  # UI reads do not wait behind network requests in the shared background scan.
  try:
   with S.connection(self.root)as db:
    revision=db.execute("select value from metadata where key='revision'").fetchone()[0]
    versions=db.execute("select value from metadata where key='results_revision'").fetchone();results_version=versions[0] if versions else revision
    row=db.execute("select payload from live_documents where id='catalog'").fetchone();catalog=json.loads(row[0]) if row else None
    if not catalog or not catalog.get('allDates') or catalog.get('coreRevision')!=revision:raise ValueError('Luettelo odottaa aineistoversiota')
    if not key:
     catalog['resultsRevision']=results_version
     day=INDEX.today(self)
     for event in catalog['competitions']:
      event['group'],event['stateLabel']=INDEX.state(event,day)
     return catalog
    key=catalog.get('aliases',{}).get(key,key);event=next((e for e in catalog['competitions']if e['id']==key),None)
    if not event:raise ValueError('Kilpailua ei löytynyt')
    event['group'],event['stateLabel']=INDEX.state(event,INDEX.today(self))
    if event.get('origin')=='accepted' and event.get('group')=='finished' and getattr(self,'_core_revision',None)==revision:return INDEX.accepted(self,event,key,self._core)
    row=db.execute('select payload from live_documents where id=?',(key,)).fetchone();value=json.loads(row[0]) if row else None
    if value and value.get('coreRevision')==revision and value.get('competition',{}).get('id')==key:
     value={**value,'competition':{**value['competition'],**event},'resultsRevision':results_version}
     return value
  except (sqlite3.Error,ValueError,TypeError,KeyError):pass
  return self.snapshot(key)if key else self.catalog()
 def _catalog(self):
  try:
   self.hydrate()
   try:value=self.reader.catalog(all_dates=True) if isinstance(self.reader,L.Reader) else self.reader.catalog()
   except Exception:
    accepted=INDEX.core(self)
    if accepted is None:raise
    value={'version':1,'competitions':[],'weekend':L.weekend(),'checkedAt':accepted.get('calendar',{}).get('updatedAt'),'stale':True}
   value=INDEX.catalog(self,value)
   with self.database()as db:
    self.archive_sources(db);db.execute('insert or replace into live_documents values (?,?)',('catalog',json.dumps(value)))
   return value
  except Exception:
   old=self.stored('catalog')
   if old:return {**old,'stale':True}
   raise
 def identity(self,db,person,event,category=None,weight=None):
  source=re.sub(r'index(?:FIN|ENG)\.htm$','index.htm',event.get('sourceUrl',''));club=re.sub(r'\s*\(FIN\)\s*\(\)\s*$','',person['club']);name=person_fold(person['name'])
  core=getattr(self,'_core',None)
  if core:
   if getattr(self,'_identity_core',None) is not core:
    self._identity_core=core;self._names={};self._entries={};self._clubs={}
    for competition in core.get('data',{}).get('competitions',[]):
     for row in competition['rows']:
      token=person_fold(row['name']);team=fold(row['club']);self._names.setdefault(token,set()).add(row['athleteId']);self._clubs.setdefault(team,set()).add(row['club']);key=(INDEX.canonical(competition.get('source')),token,team,row['category'],row['weight']);self._entries.setdefault(key,[]).append(row)
   found=self._entries.get((INDEX.canonical(source),name,fold(club),category,weight),[]);person['resultId']=found[0]['resultId'] if len(found)==1 else None
   candidates={found[0]['athleteId']} if len(found)==1 else self._names.get(name,set()) if len(name.split())>=2 else set();person['athleteId']=next(iter(candidates)) if len(candidates)==1 else None
   clubs=self._clubs.get(fold(club),set());person['matchedClub']=next(iter(clubs)) if len(clubs)==1 else None
   return person['athleteId']
  where="replace(replace(competition_id,'indexFIN.htm','index.htm'),'indexENG.htm','index.htm')=? and paini_person(name)=? and paini_fold(club)=?";args=[source,name,fold(club)]
  if category is not None:where+=' and category=? and weight=?';args.extend([category,weight])
  found=db.execute('select id,athlete_id from placements where '+where,args).fetchall();person['resultId']=found[0][0] if len(found)==1 else None
  if len(found)==1:person['athleteId']=found[0][1]
  else:
   names=db.execute('select distinct athlete_id from placements where paini_person(name)=?',(name,)).fetchall() if len(name.split())>=2 else []
   person['athleteId']=names[0][0] if len(names)==1 else None
  clubs=db.execute('select distinct club from placements where paini_fold(club)=?',(fold(club),)).fetchall();person['matchedClub']=clubs[0][0] if len(clubs)==1 else None
  return person['athleteId']
 def same_source_row(self,db,table,ident,key,event):
  if table not in {'live_participants','live_matches','live_match_details'}:raise ValueError('Tuntematon lähdetaulu')
  previous=db.execute('select competition_id from '+table+' where id=?',(ident,)).fetchone()
  if not previous or previous[0]==key:return
  source=db.execute('select source from live_competitions where id=?',(previous[0],)).fetchone()
  if not source or INDEX.canonical(source[0])!=INDEX.canonical(event.get('sourceUrl')):raise ValueError('Sama lähderivitunnus viittaa eri kilpailuun')
  db.execute('update live_competitions set state=? where id=?',('alias:'+key,previous[0]))
 def rebind(self,value,event):
  if not value or not getattr(self,'_core',None) or value.get('coreRevision')==self._core_revision:return value
  key=event['id']
  with self.database()as db:
   for person in [*value.get('participants',[]),*value.get('placements',[])]:
    self.identity(db,person,event,person.get('category'),person.get('weight'))
    db.execute('update live_participants set athlete_id=? where id=? and competition_id=?',(person.get('athleteId'),person['id'],key))
   for match in value.get('matches',[]):
    for color in ['red','blue']:self.identity(db,match[color],event,match.get('category'),match.get('weight'))
    db.execute('update live_match_details set red_athlete_id=?,blue_athlete_id=?,payload=? where id=? and competition_id=?',(match['red'].get('athleteId'),match['blue'].get('athleteId'),json.dumps(match),match['id'],key))
  if event.get('resultSource'):
   accepted=INDEX.accepted(self,event,key,self._core);value={**value,'placements':accepted['placements'],'matches':accepted['matches'],'matchesScope':'accepted'}
  value={**value,'competition':event,'coreRevision':self._core_revision,'resultsRevision':self._core['resultsRevision']}
  with self.database()as db:db.execute('insert or replace into live_documents values (?,?)',(key,json.dumps(value)))
  return value
 def snapshot(self,key):
  with self.scan_guard():return self._snapshot(key)
 def _snapshot(self,key):
  catalog=self.catalog();key=catalog.get('aliases',{}).get(key,key);event=next((e for e in catalog['competitions'] if e['id']==key),None)
  if event is None:raise ValueError('Kilpailutunnusta ei löytynyt')
  if event.get('origin') in {'calendar','accepted'} and (not event.get('liveId') and not event.get('hasLiveSource') or event.get('resultSource') and event.get('group')=='finished'):
   return INDEX.accepted(self,event,key)
  old=self.rebind(self.stored(key),event)
  try:
   live_id=event.get('liveId',key)
   value=self.reader.snapshot(live_id,event) if not event.get('liveId') and event.get('hasLiveSource') else self.reader.snapshot(live_id)
   if value['competition']['id']!=live_id:raise ValueError('Kilpailuviittaus ei täsmää')
   value={**value,'competition':{**value['competition'],**event,'id':key},'coreRevision':getattr(self,'_core_revision',None),'resultsRevision':getattr(self,'_core',{}).get('resultsRevision')}
   if old and value.get('registrationCount') is None and old.get('registrationCount') is not None:
    value={**value,'participants':old.get('participants',[]),'registrationCount':old['registrationCount'],'entriesCheckedAt':old.get('entriesCheckedAt'),'entriesStale':True,'issues':[*value.get('issues',[]),'Ilmoittautujien viimeisin onnistunut tarkistus säilytettiin']}
   approved_snapshot=INDEX.accepted(self,event,key) if event.get('resultSource') else None
   with self.database()as db:
    prior={m['id']:m for m in (old or {}).get('matches',[])};merged=[];seen=set()
    for match in value['matches']:
     accepted=prior.get(match['id']);seen.add(match['id'])
     if accepted and accepted['state']=='finished' and (any(accepted.get(f)!=match.get(f) for f in ['winner','result','points','category','weight','round']) or any(accepted[side].get(f)!=match[side].get(f) for side in ['red','blue'] for f in ['name','club','color','sourceId'])):
      token=hashlib.sha256((key+match['id']+json.dumps(match,sort_keys=True)).encode()).hexdigest()
      db.execute('insert or ignore into live_review values (?,?,?,?,?,?)',(token,key,'Vahvistetun ottelun lähdetulos muuttui',json.dumps(accepted),json.dumps(match),L.stamp()));merged.append(accepted);value={**value,'stale':True,'issues':[*value.get('issues',[]),'Muuttunut vahvistettu tulos odottaa tarkistusta']}
     else:merged.append(match)
    for ident,match in prior.items():
     if ident not in seen and match['state']=='finished':merged.append(match);value={**value,'stale':True,'issues':[*value.get('issues',[]),'Aiempi vahvistettu ottelu puuttuu uudesta lähteestä']}
    value={**value,'matches':merged};event=value['competition'];state=event.get('group',event.get('sourceState')) or 'upcoming'
    approved=approved_snapshot
    if approved and approved['placements']:
     prior={(person_fold(p['name']),fold(p['club']),p['category'],p['weight']):p for p in approved['placements']}
     for proposed in value.get('placements',[]):
      accepted=prior.get((person_fold(proposed['name']),fold(proposed['club']),proposed['category'],proposed['weight']))
      if accepted is None or any(accepted.get(field)!=proposed.get(field) for field in ['name','club','category','weight','place']):
       token=hashlib.sha256((key+json.dumps(proposed,sort_keys=True)).encode()).hexdigest()
       db.execute('insert or ignore into live_review values (?,?,?,?,?,?)',(token,key,'Lähteen sijoitusehdotus odottaa hyväksyntää',json.dumps(accepted),json.dumps(proposed),L.stamp()))
     value={**value,'placements':approved['placements']}
     checked_matches=[]
     for proposed in merged:
      for color in ['red','blue']:self.identity(db,proposed[color],event,proposed.get('category'),proposed.get('weight'))
      pair={proposed[color].get('resultId') for color in ['red','blue']}
      known=[m for m in approved['matches'] if {m[color].get('resultId') for color in ['red','blue']}==pair and m.get('round')==proposed.get('round')]
      if known:
       accepted=known[0] if len(known)==1 else None
       same=accepted and all(accepted[color].get('resultId')==proposed[color].get('resultId') for color in ['red','blue']) and all(accepted.get(field)==proposed.get(field) for field in ['winner','points','method'])
       if not same:
        token=hashlib.sha256((key+json.dumps(proposed,sort_keys=True)).encode()).hexdigest()
        db.execute('insert or ignore into live_review values (?,?,?,?,?,?)',(token,key,'Hyväksytyn ottelun lähdemuutos odottaa hyväksyntää',json.dumps(accepted),json.dumps(proposed),L.stamp()))
        proposed={**accepted,'id':proposed['id'],'number':proposed.get('number')} if accepted else {**proposed,'winner':None,'state':'unrecognized'}
        value={**value,'stale':True,'issues':[*value.get('issues',[]),'Hyväksytyn tuloksen lähdemuutos odottaa tarkistusta']}
      checked_matches.append(proposed)
     merged=checked_matches;value={**value,'matches':merged}
    for placement in value.get('placements',[]):self.identity(db,placement,event,placement.get('category'),placement.get('weight'))
    db.execute('insert or replace into live_competitions values (?,?,?,?,?,?,?)',(key,event['title'],event['date'],event.get('sourceUrl'),value.get('registrationCount'),value['checkedAt'],state))
    db.execute('delete from live_participants where competition_id=?',(key,))
    for p in value.get('participants',[]):
     # Exact competition rows bind stable result IDs. Otherwise only an
     # unambiguous full name can reuse an existing athlete identity.
     athlete=self.identity(db,p,event,p.get('category'),p.get('weight'))
     if athlete is not None:db.execute("update live_review set reason='Ratkaistu: painijatunnus vahvistui',accepted=? where id=?",(json.dumps({'athleteId':athlete,'resultId':p.get('resultId')}),'participant-'+p['id']))
     if athlete is None:
      token='participant-'+p['id'];db.execute('insert or ignore into live_review values (?,?,?,?,?,?)',(token,key,'Osallistujan pysyvää painijatunnusta ei voitu vahvistaa',None,json.dumps(p),L.stamp()))
     self.same_source_row(db,'live_participants',p['id'],key,event)
     db.execute('insert or replace into live_participants values (?,?,?,?,?,?,?,?)',(p['id'],key,p['name'],p['club'],p['category'],p['weight'],athlete,p.get('sourceUrl')))
    db.execute('delete from live_matches where competition_id=?',(key,))
    db.execute('delete from live_match_details where competition_id=?',(key,))
    for m in merged:
     for color in ['red','blue']:self.identity(db,m[color],event,m.get('category'),m.get('weight'))
     self.same_source_row(db,'live_matches',m['id'],key,event);self.same_source_row(db,'live_match_details',m['id'],key,event)
     db.execute('insert or replace into live_matches values (?,?,?,?,?,?,?,?,?,?)',(m['id'],key,m['number'],m['red']['name'],m['blue']['name'],m['state'],m.get('winner'),m.get('result'),m.get('points'),m.get('sourceUrl')))
     db.execute('insert or replace into live_match_details values (?,?,?,?,?,?,?,?,?,?)',(m['id'],key,m.get('category'),m.get('weight'),m.get('matLabel'),m.get('startLabel'),m['red'].get('athleteId'),m['blue'].get('athleteId'),m['state'],json.dumps(m)))
    for kind,checked,interval,stale in [('participants',value.get('entriesCheckedAt'),3600,value.get('entriesStale',False)),('bouts',value['checkedAt'],max(60,int(os.environ.get('PAINI_LIVE_INTERVAL','300'))),value.get('stale',False))]:
     db.execute('insert or replace into live_refresh values (?,?,?,?,?)',(key,kind,checked,interval,int(stale)))
    self.archive_sources(db)
    db.execute('insert or replace into live_documents values (?,?)',(key,json.dumps(value)))
   return value
  except Exception:
   with self.database()as db:self.archive_sources(db)
   if old:
    value={**old,'stale':True,'entriesStale':True,'updateError':'Kilpailutietoja ei voitu päivittää'}
    with self.database()as db:db.execute('insert or replace into live_documents values (?,?)',(key,json.dumps(value)));db.execute('update live_refresh set stale=1 where competition_id=?',(key,))
    return value
   if event.get('origin') in {'calendar','accepted'}:return {**INDEX.accepted(self,event,key),'stale':True,'updateError':'Kilpailulähdettä ei tavoiteta. Kilpailun perustiedot säilyvät.'}
   raise
 def collect_due(self):
  catalog=self.catalog();results=[];errors=[];day=datetime.date.fromisoformat(INDEX.today(self));deadline=time.monotonic()+90
  for event in catalog['competitions']:
   if event.get('group')=='finished' and event.get('resultSource') or not (event.get('liveId') or event.get('hasLiveSource') or event.get('brottlottUrl')):continue
   if event.get('end',event.get('date','9999-12-31'))<(day-datetime.timedelta(days=7)).isoformat():continue
   if time.monotonic()>deadline:errors.append({'competition':event['id'],'reason':'Yhteisen hakukierroksen aikaraja; aiemmat tiedot säilyivät'});continue
   try:results.append(self.snapshot(event['id']))
   except Exception:errors.append({'competition':event['id'],'reason':'Kilpailulähteen tarkistus epäonnistui'})
  status={'checkedAt':L.stamp(),'competitions':len(results),'participants':sum(len(v.get('participants',[])) for v in results),'stale':bool(catalog.get('stale')) or bool(errors) or any(v.get('stale') for v in results),'errors':errors}
  with self.database()as db:self.archive_sources(db);db.execute('insert or replace into live_documents values (?,?)',('scan-status',json.dumps(status)))
  return status

def export_shared(service):
 """Atomic distribution of the very same SQLite DB, including source caches.
 The accepted core is not rewritten or reconstructed from live observations.
 """
 with tempfile.TemporaryDirectory(prefix='paini-feed-export-') as temporary:
  file=pathlib.Path(temporary)/'snapshot.sqlite'
  with service.database()as source:
   source.commit();target=sqlite3.connect(file);source.backup(target);target.close()
  with sqlite3.connect(file)as check:
   if check.execute('pragma integrity_check').fetchone()[0]!='ok' or check.execute('pragma foreign_key_check').fetchone():raise ValueError('Yhteinen tietokanta ei ole ehjä')
  with tempfile.NamedTemporaryFile(dir=service.root,prefix='.private-feed-',delete=False)as stream:
   destination=pathlib.Path(stream.name)
   try:
    with file.open('rb')as incoming,gzip.GzipFile(fileobj=stream,mode='wb',mtime=0)as zipped:shutil.copyfileobj(incoming,zipped)
    stream.flush();os.fsync(stream.fileno());destination.replace(service.root/S.NAME)
   finally:destination.unlink(missing_ok=True)
 (service.root/'tietokanta-tila.json').write_text(S.encode(S.stats(service.root))+'\n')
def collect(root='.',export=False):
 service=Collector(root);result=service.collect_due()
 if export:
  # Source requests append evidence to the shared archive. Rebuild its core
  # revision after collecting, preserving live rows through S.build's checkpoint.
  S.build(service.root)
  export_public(service);export_shared(service)
 return result

def export_public(service,catalog=None):
 """Small static Pages feed; accepted placements/bouts keep their existing shards."""
 catalog=catalog or service.view();docs=INDEX.core(service);snapshots={}
 with service.database()as db:
  metadata=dict(db.execute('select key,value from metadata'))
  saved={key:json.loads(payload) for key,payload in db.execute('select id,payload from live_documents') if key not in {'catalog','scan-status'}}
 for event in catalog['competitions']:
  # A finished event can still have a collected snapshot (bout numbers,
  # registrations and source warnings) that the accepted results alone cannot
  # reconstruct. Keep it after the weekend as well as during the competition.
  if event.get('origin')=='accepted' and event['group']=='finished' and event['id'] not in saved:continue
  value=saved.get(event['id'])
  if value and value.get('coreRevision')!=metadata['revision'] and value.get('competition',{}).get('id')==event['id']:
   value=service.rebind(value,event)
  if not value or value.get('competition',{}).get('id')!=event['id']:value=INDEX.accepted(service,event,event['id'],docs)
  if event.get('resultSource') and event.get('group')=='finished':
   # The final published list is the approved historical projection. Raw source
   # observations remain in live_match_details and the archive, never silently
   # becoming approved results just because they were collected successfully.
   approved=INDEX.accepted(service,event,event['id'],docs)
   value={**value,'matches':approved['matches'],'placements':approved['placements'],'matchesScope':'accepted'}
  if value!=saved.get(event['id']):
   with service.database()as db:db.execute('insert or replace into live_documents values (?,?)',(event['id'],json.dumps(value)))
  if event.get('resultSource'):
   people={row['resultId']:row for row in docs['bySource'].get(INDEX.canonical(event['resultSource']),{}).get('rows',[])}
   before=json.dumps(value.get('matches',[]),sort_keys=True)
   INDEX.numbered_metadata(service,value.get('matches',[]),people)
   if json.dumps(value.get('matches',[]),sort_keys=True)!=before:
    with service.database()as db:
     db.execute('insert or replace into live_documents values (?,?)',(event['id'],json.dumps(value)))
     for match in value.get('matches',[]):
      if not match.get('numberSource'):continue
      db.execute('update live_matches set number=? where id=? and competition_id=?',(match['number'],match['id'],event['id']))
      db.execute('update live_match_details set payload=? where id=? and competition_id=?',(json.dumps(match),match['id'],event['id']))
  snapshots[event['id']]={**value,'competition':event,'sourceDocuments':[]}
 value={'version':1,'coreRevision':metadata['revision'],'resultsRevision':metadata['results_revision'],'generatedAt':L.stamp(),'catalog':catalog,'snapshots':snapshots};raw=(json.dumps(value,ensure_ascii=False,separators=(',',':'))+'\n').encode()
 if len(raw)>16*1024*1024:raise ValueError('Kisat-vienti ylittää kokorajan; aiempaa julkaisua ei korvattu')
 with tempfile.NamedTemporaryFile(dir=service.root,prefix='.private-feed-',delete=False)as stream:
  temporary=pathlib.Path(stream.name)
  try:stream.write(raw);stream.flush();os.fsync(stream.fileno());temporary.replace(service.root/'kisat-public.json')
  finally:temporary.unlink(missing_ok=True)
 return {'bytes':len(raw),'competitions':len(catalog['competitions']),'snapshots':len(snapshots)}

def export_only(service):
 """Rebind an authorized registry/result decision without making a source request."""
 old=service.stored('catalog') or {};remote={'version':1,'competitions':[],'weekend':L.weekend(),'checkedAt':old.get('checkedAt'),'stale':old.get('stale',False)}
 catalog=INDEX.catalog(service,remote,resolve_sources=False)
 with service.database()as db:db.execute('insert or replace into live_documents values (?,?)',('catalog',json.dumps(catalog)))
 result=export_public(service,catalog);export_shared(service)
 return result

if __name__=='__main__':
 import sys
 print(json.dumps(export_only(Collector('.')) if '--export-only' in sys.argv[1:] else collect(export=True)))
