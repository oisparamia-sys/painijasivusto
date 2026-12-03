"""Read-only weekend bout lists. No result registry, Git or source data writes."""
import datetime,gzip,hashlib,html.parser,io,re,threading,time,urllib.parse,urllib.request
from zoneinfo import ZoneInfo
from source_http import open_source
METHODS={'SV':'Selätys','PV':'Pistevoitto','YPV':'Ylivoimainen pistevoitto','VFA':'Selätys','VPO':'Pistevoitto','VPO1':'Pistevoitto','VSU':'Ylivoimainen pistevoitto','VSU1':'Ylivoimainen pistevoitto','VP':'Pistevoitto','VT':'Selätys','GS':'Ylivoimainen pistevoitto','FI':'Voitto vastustajan loukkaantumisen vuoksi','LOUK':'Voitto vastustajan loukkaantumisen vuoksi'}
HOSTS={'brottlott.appspot.com','turniereklassisch.ringerdb.de'}
CATALOG='https://brottlott.appspot.com/FI'
class Node:
 def __init__(self,tag='',attrs=()):self.tag=tag;self.attrs=dict(attrs);self.children=[]
 def all(self,tag):
  for child in self.children:
   if isinstance(child,Node):
    if child.tag==tag:yield child
    yield from child.all(tag)
 def text(self):return ''.join(c.text() if isinstance(c,Node) else c for c in self.children)
class DOM(html.parser.HTMLParser):
 def __init__(self,value):
  super().__init__(convert_charrefs=True);self.root=Node();self.stack=[self.root];self.feed(value)
 def handle_starttag(self,tag,attrs):
  n=Node(tag,attrs);self.stack[-1].children.append(n)
  if tag=='br':n.children.append('\n')
  if tag not in {'br','meta','link','input','img','hr','source','wbr','area','base','embed'}:self.stack.append(n)
 def handle_endtag(self,tag):
  for i in range(len(self.stack)-1,0,-1):
   if self.stack[i].tag==tag:self.stack=self.stack[:i];break
 def handle_data(self,data):self.stack[-1].children.append(data)
def clean(value):return re.sub(r'\s+',' ',value).strip()
def weekend(day=None):
 day=day or datetime.datetime.now(ZoneInfo('Europe/Helsinki')).date()
 friday=day+datetime.timedelta(days=4-day.weekday())
 return {'from':friday.isoformat(),'to':(friday+datetime.timedelta(days=2)).isoformat()}
def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def parse_catalog(page,scope=None):
 dom=DOM(page).root;select=next((x for x in dom.all('select')if x.attrs.get('id')=='tourS'),None)
 if select is None:raise ValueError('Brottlottin kilpailuluetteloa ei tunnistettu')
 events=[]
 for opt in select.all('option'):
  label=clean(opt.text());date=re.search(r'\((\d{4}-\d{2}-\d{2})\)\s*$',label);value=opt.attrs.get('value','')
  if not date or value=='null':continue
  date=datetime.date.fromisoformat(date[1]).isoformat()
  if scope and not scope['from']<=date<=scope['to']:continue
  tour=urllib.parse.unquote_plus(value);key=hashlib.sha256((tour+'|'+date).encode()).hexdigest()[:24]
  classes=opt.attrs.get('class','').split();source_state='finished' if 'completedT' in classes else 'upcoming' if 'plannedT' in classes else 'live' if set(classes)&{'runningT','ongoingT','startedT'} else None
  events.append({'sourceState':source_state,'id':key,'title':label[:label.rfind('(')].strip(),'date':date,'brottlottUrl':CATALOG+'?'+urllib.parse.urlencode({'tour':tour})})
 return sorted({e['id']:e for e in events}.values(),key=lambda e:(e['date'],e['title']))
def source_url(page):
 for a in DOM(page).root.all('a'):
  if 'exitButtRef' in a.attrs.get('class','').split():
   url=a.attrs.get('href','');p=urllib.parse.urlsplit(url)
   if p.scheme=='https' and p.hostname=='turniereklassisch.ringerdb.de' and p.port in (None,443) and not p.username and not p.query and not p.fragment and re.fullmatch(r'/[A-Z]+/\d{4}/FI/[A-Za-z0-9_,-]+/index(?:FIN|ENG)\.htm',p.path):return url
 raise ValueError('Kilpailun alkuperäistä ottelulähdettä ei löytynyt')
def list_links(page,base):
 # Validate source DOM, not merely a successful HTTP status or CSS string.
 dom=DOM(page).root
 headings=[n for n in dom.all('td') if 'StdTitel' in n.attrs.get('class','').split() and clean(n.text())]
 anchors=list(dom.all('a'));published=any(re.fullmatch(r'[A-Z]+\d+(?:KF|mld|NR)\d+\.htm',a.attrs.get('href',''),re.I) for a in anchors)
 empty=bool(headings) and (bool(re.search(r'Ottelulistoja ei ole julkaistu',page,re.I)) or (any(re.fullmatch(r'index(?:FIN|ENG)\.htm',a.attrs.get('href',''),re.I) for a in anchors) and 'Turnierverwaltung' in page))
 if not headings or not (published or empty):raise ValueError('Kilpailusivun rakennetta ei tunnistettu')
 result={}
 for a in DOM(page).root.all('a'):
  path=a.attrs.get('href','')
  if re.fullmatch(r'[A-Z]+\d+KF\d+\.htm',path,re.I):result[urllib.parse.urljoin(base,path)]=clean(a.text())
 if len(result)>160:raise ValueError('Ottelulistojen määrä ylittää turvallisen hakurajan')
 return result

def entry_links(page,base):
 return {urllib.parse.urljoin(base,a.attrs['href']):clean(a.text()) for a in DOM(page).root.all('a') if re.fullmatch(r'[A-Z]+\d+mld\d+\.htm',a.attrs.get('href',''),re.I)}
def parse_entries(page,url,label):
 dom=DOM(page).root;rows=[];category='';weight='';occurrences={}
 if not re.search(r'StdTitel',page,re.I):raise ValueError('Ilmoittautujalistan rakennetta ei tunnistettu')
 for tr in dom.all('tr'):
  cells=[c for c in tr.children if isinstance(c,Node) and c.tag=='td'];texts=[clean(c.text()) for c in cells]
  if len(cells)>=3 and re.fullmatch(r'[\d.,]+ kg',texts[0]):weight=texts[0][:-3];category=texts[1];continue
  if len(cells)>=3 and category and texts[1] and texts[2] and not texts[0]:
   name,club=texts[1:3];token=url+'|'+category+'|'+weight+'|'+name+'|'+club;occurrence=occurrences.get(token,0);occurrences[token]=occurrence+1;identity=token if occurrence==0 else token+'|duplicate:'+str(occurrence);rows.append({'id':hashlib.sha256(identity.encode()).hexdigest()[:24],'name':name,'club':club,'category':category,'weight':weight,'sourceUrl':url})
 count=re.search(r'\((\d+)\s+(?:Meld\.|Ilmoitt|Entries)',page,re.I)
 if count and int(count[1])!=len(rows):raise ValueError('Ilmoittautujamäärä ei täsmää lähdeluetteloon')
 if not rows and not (count and int(count[1])==0):raise ValueError('Ilmoittautujalista on tyhjä tai sitä ei tunnistettu')
 return rows

def parse_list(page,url,label):
 dom=DOM(page).root;category='';matches=[];issues=[]
 for tr in dom.all('tr'):
  cells=[c for c in tr.children if isinstance(c,Node)and c.tag=='td']
  if len(cells)==1 and 'StdTitelAKlasse' in cells[0].attrs.get('class',''):category=clean(cells[0].text());continue
  if len(cells)<6:continue
  number=re.fullmatch(r'\s*(\d+)\s*(?:\n\s*([\d.,]+)\s*kg)?\s*',cells[0].text())
  if not number:continue
  sides=[]
  for cell,color in zip(cells[2:4],['red','blue']):
   anchors=[a for a in cell.all('a')if re.fullmatch(r'[A-Z]+\d+NR\d+\.htm',a.attrs.get('href',''),re.I)]
   if len(anchors)!=1:break
   anchor=anchors[0];name=clean(anchor.text());club=clean(cell.text().replace(anchor.text(),'',1))
   sides.append({'name':name,'club':club,'color':color,'sourceId':anchor.attrs['href']})
  if len(sides)!=2 or not all(p['name']and p['club']for p in sides)or sides[0]['sourceId']==sides[1]['sourceId']:
   issues.append('Ottelun '+number[1]+' painijaparia ei voitu vahvistaa');continue
  result=clean(cells[4].text());points=clean(cells[5].text())
  parsed=re.fullmatch(r'([A-ZÄÖÜ]+\d?)\s+(\d+)\s*:\s*(\d+)',result)
  bold=[bool(list(c.all('b')) or list(c.all('strong'))) for c in cells[2:4]]
  winner=None;method='';classification=None
  if parsed:
   rp,bp=int(parsed[2]),int(parsed[3]);side='red' if rp>bp else 'blue' if bp>rp else None
   marked='red' if bold==[True,False] else 'blue' if bold==[False,True] else None
   if parsed[1] in METHODS and side and side==marked and (not points or re.fullmatch(r'\d+\s*:\s*\d+',points)):
    winner=side;method=METHODS[parsed[1]];classification=[rp,bp]
  state='finished' if winner else 'unrecognized' if result or points else 'upcoming'
  if state=='unrecognized':issues.append('Ottelun '+number[1]+' tulosta ei voitu vahvistaa')
  row_text=clean(' '.join(c.text() for c in cells[6:]));mat=re.search(r'\b(?:Matto|Matta|Mat|Tapis)\s*[:#]?\s*(\d{1,2}|[A-Z])\b',row_text,re.I);start=re.search(r'\b(?:klo|start|begin|alkaa)\s*[:]?\s*(\d{1,2}[.:]\d{2})',row_text,re.I)
  matches.append({'matLabel':mat[0] if mat else None,'startLabel':start[0] if start else None,'style':'greco' if re.search(r'\b(?:GR|KR)\b|greco|kreikkalais',category,re.I) else 'freestyle' if re.search(r'\b(?:FS|VP)\b|freestyle|vapaa',category,re.I) else None,'id':url+'#'+number[1],'number':int(number[1]),'list':label,'category':category,'weight':number[2]or'','round':clean(cells[1].text()),'red':sides[0],'blue':sides[1],'result':result,'points':points,'state':state,'winner':winner,'method':method,'classification':classification,'sourceUrl':url})
 if not matches:raise ValueError('Ottelulistan rivejä ei tunnistettu')
 return matches,issues
class Reader:
 def __init__(self,fetch=None,day=None):
  self.fetch=fetch or self.download;self.day=day;self.cache={};self.failures={};self.retry_until={};self.lock=threading.RLock();self.fetch_lock=threading.RLock();self.snapshots={}
 def download(self,url):
  if urllib.parse.urlsplit(url).hostname=='turniereklassisch.ringerdb.de':
   from ligadb import get
   return get(url)
  request=urllib.request.Request(url,headers={'User-Agent':'Painija-private-preview/1.0','Accept-Encoding':'gzip'})
  with open_source(request,HOSTS,timeout=12)as response:
   raw=response.read(3_000_001)
   if len(raw)>3_000_000:raise ValueError('Lähdetiedosto on liian suuri')
   if raw[:2]==b'\x1f\x8b':
    with gzip.GzipFile(fileobj=io.BytesIO(raw))as zipped:raw=zipped.read(3_000_001)
   if len(raw)>3_000_000:raise ValueError('Lähdetiedosto on liian suuri')
  for encoding in ['utf-8-sig','cp1252']:
   try:return raw.decode(encoding)
   except UnicodeDecodeError:pass
  raise ValueError('Lähteen merkistöä ei tunnistettu')
 def read(self,url,ttl):
  # One shared source cache prevents multiple browser tabs multiplying polling.
  with self.fetch_lock:
   cached=self.cache.get(url)
   if cached and time.monotonic()-cached[0]<ttl:return cached[1],cached[2],False
   if time.monotonic()<self.retry_until.get(url,0):
    if cached:return cached[1],cached[2],True
    raise OSError('Lähdepalvelun odotusaika on voimassa')
   failed=self.failures.get(url)
   if failed is not None and time.monotonic()-failed<30:
    if cached:return cached[1],cached[2],True
    raise OSError('Lähteen uutta yritystä odotetaan')
   try:
    value=self.fetch(url);self.failures.pop(url,None);now=stamp();self.cache[url]=(time.monotonic(),value,now);return value,now,False
   except Exception as error:
    if getattr(error,'code',None) in {429,503}:
     from email.utils import parsedate_to_datetime
     value=(getattr(error,'headers',None) or {}).get('Retry-After','');wait=30
     try:wait=max(30,int(value))
     except (ValueError,TypeError):
      try:wait=max(30,(parsedate_to_datetime(value)-datetime.datetime.now(datetime.timezone.utc)).total_seconds())
      except (ValueError,TypeError,OverflowError):pass
     self.retry_until[url]=time.monotonic()+wait
    self.failures[url]=time.monotonic()
    if cached:return cached[1],cached[2],True
    raise
 def catalog(self,all_dates=False):
  scope=weekend(self.day()if self.day else None);page,checked,stale=self.read(CATALOG,3600)
  return {'version':1,'weekend':scope,'competitions':parse_catalog(page,None if all_dates else scope),'checkedAt':checked,'stale':stale}
 def snapshot(self,key,event=None):
  try:return self._snapshot(key,event)
  except Exception:
   with self.lock:old=self.snapshots.get(key)
   if old:return {**old[1],'stale':True,'updateError':'Lähteen päivitys epäonnistui'}
   raise
 def _snapshot(self,key,event=None):
  with self.lock:
   catalog=self.catalog(all_dates=True) if event is None else {'weekend':weekend(self.day()if self.day else None),'stale':False};event=next((e for e in catalog['competitions']if e['id']==key),None) if event is None else event
   if event is None:raise ValueError('Kilpailu ei kuulu tämän viikonlopun valikoimaan')
   old=self.snapshots.get(key)
   if old and time.monotonic()-old[0]<60:return old[1]
   # Minute polling stays opt-in until the source provider's limits are confirmed.
   import os
   day=(self.day()if self.day else datetime.datetime.now(ZoneInfo('Europe/Helsinki')).date()).isoformat()
   interval=3600 if event.get('end',event['date'])<day else max(60,int(os.environ.get('PAINI_LIVE_INTERVAL','300'))) if event['date']<=day else 300
   if event.get('brottlottUrl'):page,_,stale=self.read(event['brottlottUrl'],interval);source=source_url(page)
   else:source=source_url('<a class="exitButtRef" href="'+html.escape(event['sourceUrl'],quote=True)+'">Lähde</a>');stale=False
   index,checked,old_index=self.read(source,interval);links=list_links(index,source);matches=[];issues=[];participants=[];entries_stale=False;entry_times=[];stale=stale or old_index or catalog['stale'];times=[checked]
   # Stop a failing source before a browser retry can queue unbounded work.
   deadline=time.monotonic()+40
   for url,label in links.items():
    if time.monotonic()>deadline:raise OSError('Ottelulähteen tarkistus ylitti aikarajan')
    try:
     page,checked,old_page=self.read(url,interval);times.append(checked);stale=stale or old_page;rows,warnings=parse_list(page,url,label);matches.extend(rows);issues.extend(warnings)
    except Exception:
     if old:raise OSError('Ottelulistan päivitys epäonnistui; aiemmat tiedot säilyvät')
     raise OSError('Kaikkia ottelulistoja ei saatu ladattua')
   if len({m['number']for m in matches})!=len(matches):raise ValueError('Lähteen ottelunumeroissa on ristiriita')
   for url,label in entry_links(index,source).items():
    if time.monotonic()>deadline:raise OSError('Kilpailulähteen tarkistus ylitti aikarajan')
    try:
     page,when,outdated=self.read(url,3600);participants.extend(parse_entries(page,url,label));entry_times.append(when);entries_stale=entries_stale or outdated
    except Exception:
     if old:participants=old[1].get('participants',[]);entries_stale=True;entry_times=[old[1].get('entriesCheckedAt',old[1]['checkedAt'])];issues.append('Ilmoittautujalistaa ei voitu päivittää');break
     issues.append('Ilmoittautujalistaa ei voitu vahvistaa');entries_stale=True
   source_links=[];documents=[];placements=[]
   for a in DOM(index).root.all('a'):
    href=a.attrs.get('href','');label=clean(a.text())
    if re.fullmatch(r'[A-Za-z0-9_,.-]+\.htm',href) and label and not href.lower().startswith('index'):
     source_links.append({'label':label,'href':urllib.parse.urljoin(source,href),'kind':'participants' if 'mld' in href.lower() else 'brackets' if re.search(r'kaavio|pool|group|bracket|lohk',label,re.I) else 'results' if re.search(r'tulos|result|sijoitus|ranking',label,re.I) else 'bouts' if re.search(r'KF\d+',href,re.I) else 'clubs' if re.search(r'seura|club|team|verein',label,re.I) else 'source'})
   others=[link for link in source_links if link['kind'] not in {'participants','bouts'}]
   if len(others)>80:issues.append('Osa täydentävistä lähdesivuista jäi turvallisen hakurajan ulkopuolelle')
   previous_docs={d['url']:d for d in (old[1].get('sourceDocuments',[]) if old else [])}
   for link in others[:80]:
    if time.monotonic()>deadline:issues.append('Täydentävien lähdesivujen tarkistus ylitti aikarajan');stale=True;break
    try:
     page,when,outdated=self.read(link['href'],interval);tree=DOM(page).root;rows=[[clean(c.text()) for c in tr.children if isinstance(c,Node) and c.tag in {'td','th'}] for tr in tree.all('tr')];rows=[row for row in rows if any(row)]
     if not rows:raise ValueError('Täydentävän lähdesivun rakennetta ei tunnistettu')
     documents.append({'url':link['href'],'kind':link['kind'],'label':link['label'],'checkedAt':when,'rows':rows});stale=stale or outdated
     if link['kind']=='results' and not outdated:
      from ligadb import html_results
      for group in html_results(page):
       for place,name,club in group['rows']:
        placements.append({'id':hashlib.sha256((link['href']+'|'+group['category']+'|'+group['weight']+'|'+name+'|'+club).encode()).hexdigest()[:24],'name':name,'club':club,'category':group['category'],'weight':group['weight'],'place':int(place.rstrip('.')),'sourceUrl':link['href']})
    except Exception:
     if link['href'] in previous_docs:documents.append(previous_docs[link['href']])
     issues.append('Täydentävää lähdesivua ei voitu päivittää');stale=True
   result={'version':1,'placements':placements,'sourceDocuments':documents,'participants':participants,'registrationCount':len(participants) if entry_times and not entries_stale else old[1].get('registrationCount') if old and entries_stale else None,'entriesCheckedAt':min(entry_times) if entry_times else None,'entriesStale':entries_stale,'sourceLinks':source_links,'competition':{**event,'sourceUrl':source},'weekend':catalog['weekend'],'matches':sorted(matches,key=lambda m:(m['state']=='finished',m['number'])),'clubs':sorted({p['club']for m in matches for p in [m['red'],m['blue']]},key=str.casefold),'checkedAt':min(times),'stale':stale,'issues':issues}
   if not stale:self.snapshots[key]=(time.monotonic(),result)
   return result
