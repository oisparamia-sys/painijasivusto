"""Competition views over the accepted shared database and the existing source reader.
No calendar scraping, new identity allocation or accepted-result writes.
"""
import datetime,gzip,hashlib,io,json,re,time,urllib.parse
from zoneinfo import ZoneInfo
COMPETITIONS={'regional','kll','international','sm','pm','em','mm','cup','competition','women-competition'}
def canonical(url):return re.sub(r'index(?:FIN|ENG)?\.htm$', 'index.htm',url or '').rstrip('/')
def ident(url):return hashlib.sha256(canonical(url).encode()).hexdigest()[:24]
def dates(text):
 cross=re.search(r'(\d{1,2})\.(\d{1,2})\.\s*[-–]\s*(\d{1,2})\.(\d{1,2})\.(20\d{2})',text)
 if cross:
  try:
   a,m,b,n,y=map(int,cross.groups());first=datetime.date(y-int(m>n),m,a).isoformat();last=datetime.date(y,n,b).isoformat();return (first,last) if first<=last else None
  except ValueError:return None
 found=re.findall(r'(\d{1,2})[./](\d{1,2})[./](20\d{2})',text)
 if not found:return None
 try:
  values=[datetime.date(int(y),int(m),int(d)).isoformat() for d,m,y in found]
  short=re.search(r'(?<![\d.])(\d{1,2})\.\s*[-–]\s*\d{1,2}[./]\d{1,2}[./]20\d{2}',text)
  if len(values)==1 and short:
   end=datetime.date.fromisoformat(values[0]);values.insert(0,end.replace(day=int(short[1])).isoformat())
  return min(values),max(values)
 except ValueError:return None
def today(service):return (service.reader.day() if getattr(service.reader,'day',None) else datetime.datetime.now(ZoneInfo('Europe/Helsinki')).date()).isoformat()
def state(event,day):
 if event.get('calendarStatus') in {'cancelled','postponed'}:return ('finished' if event.get('end',event['date'])<day else 'upcoming'),'Peruttu' if event['calendarStatus']=='cancelled' else 'Siirretty'
 if event.get('sourceState')=='finished':return 'finished','Lähteen mukaan päättynyt'
 if event.get('sourceState')=='live':return 'live','Lähteen mukaan käynnissä'
 if event.get('end',event['date'])<day:return 'finished','Kilpailun ajankohta päättynyt'
 if event['date']<=day:return 'upcoming','Tänään · käynnistymistä ei vahvistettu'
 return 'upcoming','Tuleva kilpailu'
def core(service):
 with service.database() as db:
  if not db.execute("select 1 from sqlite_master where name='documents'").fetchone():return None
  revision=db.execute("select value from metadata where key='revision'").fetchone()[0]
  if getattr(service,'_core_revision',None)==revision:return service._core
  docs={key:json.loads(gzip.decompress(raw)) for key,raw in db.execute("select key,payload from documents where key in ('data','bouts','calendar')")}
  version=db.execute("select value from metadata where key='results_revision'").fetchone();docs['resultsRevision']=version[0] if version else revision
 data=docs.get('data',{});bouts=docs.get('bouts',{})
 docs['bySource']={canonical(c['source']):c for c in data.get('competitions',[]) if c.get('source')}
 docs['people']={p['id']:p for p in data.get('athleteRegistry',{}).get('athletes',[])}
 docs['matches']={}
 docs['resultChecks']={canonical(c['key']):c.get('checkedAt') for c in bouts.get('competitions',[]) if c.get('key')}
 for match in bouts.get('matches',[]):docs['matches'].setdefault(canonical(match['competition']),[]).append(match)
 service._core_revision=revision;service._core=docs
 return docs
def accepted_events(competitions):
 events={}
 for c in competitions:
  source=canonical(c.get('source'))
  span=dates(c.get('details',''))
  if not source or not span:continue
  events[source]={'id':ident(source),'title':c['title'],'date':span[0],'end':span[1],'location':c['details'].split(',')[0],'sourceUrl':c['source'],'resultSource':source,'origin':'accepted','links':[],'hasResults':True}
 return events
def matched_calendar_source(event,accepted,known=None):
 known=set(accepted if known is None else known)
 sources={canonical(link['href']) for link in event.get('links',[]) if urllib.parse.urlsplit(link['href']).hostname=='turniereklassisch.ringerdb.de' and re.search(r'/index(?:FIN|ENG)?\.htm$',link['href'])}
 direct={canonical(link['href']) for link in event.get('links',[]) if canonical(link['href']) in known}
 if len(direct)==1 and (not sources or sources==direct):return next(iter(direct))
 if direct or sources or event.get('category') not in COMPETITIONS:return None
 normalize=lambda value:re.sub(r'[^\w]+',' ',value.casefold()).strip()
 city=lambda value:normalize(re.split(r'[(,]',value)[0])
 candidates=[key for key,item in accepted.items() if item.get('resultSource') and normalize(item['title'])==normalize(event['title']) and item['date']==event['start'] and item['end']==event['end'] and city(item['location']) and city(item['location'])==city(event['location'])]
 return candidates[0] if len(candidates)==1 else None
def catalog(service,remote,resolve_sources=True):
 docs=core(service)
 if docs is None:return remote
 day=today(service);events={};saved=service.stored('catalog') or {};aliases=dict(saved.get('aliases',{}))
 events=accepted_events(docs['bySource'].values())
 for event in docs.get('calendar',{}).get('events',[]):
  if event['category'] not in COMPETITIONS or event['status']=='removed':continue
  sources={canonical(link['href']) for link in event.get('links',[]) if urllib.parse.urlsplit(link['href']).hostname=='turniereklassisch.ringerdb.de' and re.search(r'/index(?:FIN|ENG)?\.htm$',link['href'])}
  # Conflicting references are never guessed into one competition.
  source=next(iter(sources)) if len(sources)==1 else canonical(event['sourceUrl'])
  matched=matched_calendar_source(event,events)
  if matched:aliases[ident(source)]=ident(matched);source=matched
  prior=events.get(source,{})
  if prior.get('resultSource'):aliases[ident(event['sourceUrl'])]=ident(source)
  events[source]={**prior,'id':ident(source),'title':event['title'],'date':event['start'],'end':event['end'],'location':event['location'],'sourceUrl':prior.get('sourceUrl',next(iter(sources)) if len(sources)==1 else event['sourceUrl']),'hasLiveSource':len(sources)==1,'calendarSource':event['sourceUrl'],'calendarId':event['id'],'calendarStatus':event['status'],'description':event.get('description',''),'links':event['links'],'origin':prior.get('origin','calendar'),'verifiedAt':event.get('verifiedAt')}
 # A partial catalog or a network failure must retain previously resolved sources.
 for prior in saved.get('competitions',[]):
  if prior.get('liveId') and prior.get('sourceUrl'):
   source=canonical(prior['sourceUrl'])
   if source not in events:events[source]=prior.copy()
   else:
    for field in ['liveId','brottlottUrl','sourceState']:
     if field in prior:events[source][field]=prior[field]
 # Resolve only the source's near-term entries; accepted history is already local.
 deadline=time.monotonic()+25
 for remote_event in remote.get('competitions',[]) if resolve_sources else []:
  if not remote_event.get('date') or not remote_event.get('brottlottUrl') or not (day[:4]+'-01-01'<=remote_event['date']<=str(int(day[:4])+1)+'-12-31'):continue
  age=(datetime.date.fromisoformat(remote_event['date'])-datetime.date.fromisoformat(day)).days
  if age < -14 or age>60 or time.monotonic()>deadline:continue
  try:
   page,_,stale=service.reader.read(remote_event['brottlottUrl'],3600);source=canonical(service.reader_source_url(page))
   if stale:continue
  except Exception:continue
  prior=events.get(source,{})
  events[source]={**remote_event,**prior,'id':ident(source),'liveId':remote_event['id'],'brottlottUrl':remote_event['brottlottUrl'],'sourceUrl':prior.get('sourceUrl',source),'date':prior.get('date',remote_event['date']),'end':prior.get('end',remote_event['date']),'sourceState':remote_event.get('sourceState'),'origin':prior.get('origin','live'),'links':prior.get('links',[])}
  aliases[remote_event['id']]=ident(source)
 for event in events.values():
  event['group'],event['stateLabel']=state(event,day)
 result={**remote,'competitions':sorted(events.values(),key=lambda e:(e['date'],e['title'])),'aliases':aliases,'allDates':True,'today':day,'coreRevision':service._core_revision,'resultsRevision':docs['resultsRevision']}
 service._competition_catalog=result
 return result
def numbered_metadata(service,matches,source_people):
 """Recover display-only numbers from the exact archived comparison page.
 Never fetch a new source here or modify an accepted winner/result/identifier.
 Ambiguous pairs, reversed corners, changed scores or rounds have no number.
 """
 parser=getattr(service,'parse_numbered',None)
 if not parser:return matches
 revision=getattr(service,'_core_revision',None)
 cache=getattr(service,'_numbered_cache',None) if getattr(service,'_numbered_revision',None)==revision else None
 if cache is None:cache={};service._numbered_cache=cache;service._numbered_revision=revision
 urls={m.get('comparisonSource') for m in matches if m.get('comparisonSource') and m.get('number') is None}
 if not urls:return matches
 evidence=getattr(service,'evidence_database',service.database)
 with evidence()as db:
  for url in urls:
   token=(getattr(service,'_core_revision',None),url)
   if token in cache:continue
   row=db.execute('select b.content_gzip from source_versions v join source_blobs b on b.sha256=v.sha256 where v.source=? order by v.fetched_at desc,v.id desc limit 1',(url,)).fetchone()
   candidates=[]
   if row:
    try:
     with gzip.GzipFile(fileobj=io.BytesIO(row[0]))as stream:raw=stream.read(3_000_001)
     if len(raw)<=3_000_000:
      try:page=raw.decode('utf-8-sig')
      except UnicodeError:page=raw.decode('cp1252')
      candidates,_=parser(page,url,'')
    except (ValueError,UnicodeError,OSError):pass
   cache[token]=candidates
 def fold(value):return ' '.join(str(value or '').casefold().split())
 def club(value):
  # The country marker is retained; only its terminal parentheses differ
  # between official HTML bout lists and accepted text standings.
  return fold(re.sub(r'\(([A-Z]{3})\)\s*$',r'\1',str(value or '')))
 for match in matches:
  if match.get('number') is not None or any(match[color].get('resultId') not in source_people for color in ['red','blue']):continue
  rows=cache.get((getattr(service,'_core_revision',None),match.get('comparisonSource')),[])
  found=[]
  for row in rows:
   if row.get('state')!='finished' or row.get('winner')!=match.get('winner') or row.get('result','').split(' ')[0]!=match.get('result') or re.sub(r'\s','',row.get('points',''))!=match.get('points'):continue
   if str(row.get('weight'))!=str(match.get('weight')):continue
   if row.get('category'):
    if fold(row['category'])!=fold(match.get('category')):continue
   else:
    # Some official numbered lists omit the category header. The approved
    # pair must then have exactly one shared category at this weight.
    categories=[]
    for color in ['red','blue']:
     categories.append({fold(p.get('category')) for p in source_people.values() if fold(p.get('name'))==fold(row[color].get('name')) and club(p.get('club'))==club(row[color].get('club')) and str(p.get('weight'))==str(row.get('weight'))})
    if (categories[0] & categories[1]) != {fold(match.get('category'))} or not match.get('category'):continue
   if fold(match.get('round')) not in {fold(row.get('round')),fold(row.get('round','').split(' ',1)[-1])}:continue
   if not all(fold(row[color].get('name'))==fold(source_people[match[color]['resultId']].get('name')) and club(row[color].get('club'))==club(source_people[match[color]['resultId']].get('club')) for color in ['red','blue']):continue
   found.append(row)
  if len(found)==1:match.update(number=found[0]['number'],numberSource=match['comparisonSource'])
 return matches

def accepted(service,event,key,docs=None):
 docs=docs or core(service);source=event.get('resultSource');competition=docs['bySource'].get(source) if docs else None
 rows=competition.get('rows',[]) if competition else []
 people={}
 for row in rows:
  person=docs['people'].get(row['athleteId'],{});target=person.get('mergedInto') or row['athleteId']
  people[row['resultId']]={'id':row['resultId'],'resultId':row['resultId'],'athleteId':target,'name':docs['people'].get(target,person).get('name',row['name']),'club':row['club'],'category':row['category'],'weight':row['weight'],'place':row['place'],'sourceUrl':competition['source']}
 matches=[]
 for match in docs.get('matches',{}).get(source,[]) if source else []:
  if match['red'] not in people or match['blue'] not in people:continue
  matches.append({**match,'number':None,'list':'','red':{**people[match['red']],'color':'red'},'blue':{**people[match['blue']],'color':'blue'},'winner':'red' if match['winner']==match['red'] else 'blue','state':'finished','result':match['code'],'points':':'.join(map(str,match.get('points') or [])),'method':docs.get('bouts',{}).get('methodLabels',{}).get(match['code'],match['code']),'sourceUrl':match.get('source'),'matLabel':None,'startLabel':None})
 matches=numbered_metadata(service,matches,{row['resultId']:row for row in rows})
 calendar=docs.get('calendar',{});coverage=calendar.get('coverage',{})
 checked=docs.get('resultChecks',{}).get(source) if rows else event.get('verifiedAt') or coverage.get('lastCompleteAt') or (calendar.get('updatedAt') if coverage.get('complete') else None)
 return {'version':1,'resultsRevision':docs['resultsRevision'],'competition':{**event,'id':key},'matches':matches,'matchesScope':'accepted' if competition else 'source','participants':list(people.values()),'participantsFromResults':bool(rows),'placements':list(people.values()),'registrationCount':None,'entriesCheckedAt':None,'sourceLinks':event.get('links',[]),'sourceDocuments':[],'clubs':sorted({p['club'] for p in people.values()}),'checkedAt':checked,'resultsCheckedAt':docs.get('resultChecks',{}).get(source),'stale':False,'issues':[],'weekend':getattr(service,'_competition_catalog',{}).get('weekend')}
