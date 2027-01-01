#!/usr/bin/env python3
import os,hashlib,tempfile,importlib.util
import http.server, urllib.request, urllib.parse, json, re, html, pathlib, webbrowser, threading
from html.parser import HTMLParser
from source_archive import archive_response
from years import available,today
from source_http import open_source as checked_open,validate_url
ROOT=pathlib.Path(__file__).resolve().parents[1]
HOST='turniereklassisch.ringerdb.de'
# Verified English result pages for invalid Finnish links in the catalogue.
SOURCE_ALIASES={'https://turniereklassisch.ringerdb.de/FT/2022/FI/220115_Kouvola/indexFIN.htm': 'https://turniereklassisch.ringerdb.de/FT/2022/FI/220115_Kouvola/indexENG.htm', 'https://turniereklassisch.ringerdb.de/FT/2022/FI/221210_Ilmajoki/indexFIN.htm': 'https://turniereklassisch.ringerdb.de/FT/2022/FI/221210_Ilmajoki/indexENG.htm', 'https://turniereklassisch.ringerdb.de/FT/2024/FI/241207_Ilmajoki/indexFIN.htm': 'https://turniereklassisch.ringerdb.de/FT/2024/FI/241207_Ilmajoki/indexENG.htm', 'https://turniereklassisch.ringerdb.de/FT/2025/FI/251129_Ilmajoki/indexFIN.htm': 'https://turniereklassisch.ringerdb.de/FT/2025/FI/251129_Ilmajoki/indexENG.htm', 'https://turniereklassisch.ringerdb.de/VT/2022/FI/221210_Helsinki/indexFIN.htm': 'https://turniereklassisch.ringerdb.de/VT/2022/FI/221210_Helsinki/indexENG.htm', 'https://turniereklassisch.ringerdb.de/VT/2024/FI/241214_Helsinki/indexFIN.htm': 'https://turniereklassisch.ringerdb.de/VT/2024/FI/241214_Helsinki/indexENG.htm', 'https://turniereklassisch.ringerdb.de/VT/2025/FI/250906_Turku/indexFIN.htm': 'https://turniereklassisch.ringerdb.de/VT/2025/FI/250906_Turku/indexENG.htm', 'https://turniereklassisch.ringerdb.de/VT/2025/FI/251212_Helsinki/indexFIN.htm': 'https://turniereklassisch.ringerdb.de/VT/2025/FI/251212_Helsinki/indexENG.htm'}
def open_source(request,timeout=30):return checked_open(request,{HOST,'www.ringerdb.de'},timeout)
def get(url, fields=None):
 u=urllib.parse.urlparse(url)
 validate_url(url,{HOST,'www.ringerdb.de'})
 if fields is not None and (u.hostname!='www.ringerdb.de' or u.path.lower()!='/de/turniere/turnieruebersicht.aspx'):raise ValueError('Luettelon sivutusosoite ei kelpaa')
 request=url if fields is None else urllib.request.Request(url,data=urllib.parse.urlencode(fields).encode())
 cache_root=os.environ.get('PAINI_RUN_CACHE')
 cache=pathlib.Path(cache_root)/(hashlib.sha256((url+'\n'+json.dumps(fields,sort_keys=True)).encode()).hexdigest()+'.bin') if cache_root else None
 if cache and cache.exists():b=cache.read_bytes()
 else:
  with open_source(request,timeout=30) as r:
   validate_url(r.url,{HOST,'www.ringerdb.de'})
   b=r.read(6*1024*1024+1)
  if cache and len(b)<=6*1024*1024:
   cache.parent.mkdir(parents=True,exist_ok=True)
   with tempfile.NamedTemporaryFile(dir=cache.parent,delete=False) as f:f.write(b);temporary=f.name
   os.replace(temporary,cache)
 if len(b)>6*1024*1024:raise ValueError('Lähdetiedosto on liian suuri')
 archive_response(url,b)
 for encoding in ['utf-8-sig','cp1252']:
  try:return b.decode(encoding).replace('\x00','')
  except UnicodeDecodeError:pass
 raise ValueError('Merkistöä ei tunnistettu')
def links(s):return list(dict.fromkeys(html.unescape(x) for x in re.findall(r'href\s*=\s*[\"\']([^\"\']+)',s,re.I)))
class CatalogForm(HTMLParser):
 def __init__(self):
  super().__init__(convert_charrefs=True);self.fields={};self.current=None;self.targets={};self.anchor=None
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='input' and a.get('name') and a.get('type','text').lower() in ['hidden','text'] and 'disabled' not in a:
   self.fields[a['name']]=a.get('value','')
  if tag=='a':self.anchor=[a,[]]
 def handle_data(self,text):
  if self.anchor is not None:self.anchor[1].append(text)
 def handle_endtag(self,tag):
  if tag!='a' or self.anchor is None:return
  a,text=self.anchor;self.anchor=None;text=''.join(text).strip()
  if not text.isdecimal():return
  page=int(text)
  if 'rgCurrentPage' in a.get('class','').split():self.current=page
  target=re.fullmatch(r"javascript:__doPostBack\('([^']+)',''\)",a.get('href',''))
  if target and 'dgrTurnieruebersicht' in target[1]:self.targets[page]=target[1]

def catalog_page(s):
 form=CatalogForm();form.feed(s)
 # The source lists the total number of catalogue records, not result links.
 info=re.search(r'\brgInfoPart[^>]*>(.*?)</div>',s,re.S|re.I)
 counts=re.findall(r'<strong>\s*(\d+)\s*</strong>',info[1],re.I) if info else []
 records=len(re.findall(r'<tr\b[^>]*\bclass=["\'](?:rgRow|rgAltRow)["\']',s,re.I))
 # RingerDB omits the pager entirely when all records fit on one page.
 if not info and 'rgPager' not in s and 'dgrTurnieruebersicht' in s and 0<records<=50:
  form.current=1;return form,records,1,records
 if len(counts)!=2 or form.current is None:raise ValueError('Luettelon sivumäärää ei tunnistettu; hakua ei merkitä täydelliseksi')
 total,number=int(counts[0]),int(counts[1])
 if not 1<=form.current<=number<=40:raise ValueError('Luettelon sivumäärä ei kelpaa')
 records=len(re.findall(r'<tr\b[^>]*\bclass=["\'](?:rgRow|rgAltRow)["\']',s,re.I))
 return form,total,number,records

def catalog(year,*,allow_empty=False):
 if year not in available():raise ValueError('Vuosi ei kuulu aineiston aikarajaukseen')
 u=f'https://www.ringerdb.de/de/turniere/Turnieruebersicht.aspx?Saison={year}&land=FI&ZB=E'
 s=get(u);urls=[];expected=None;record_count=0;previous=0
 # Only the current season can legitimately have no competitions yet.
 if allow_empty and year==today().year:
  grid=re.search(r'<table\b[^>]*\bid="[^"]*dgrTurnieruebersicht_ctl00"[^>]*>(.*?)</table>',s,re.S|re.I)
  if grid and re.search(r'<tbody>\s*<tr class="rgNoRecords">\s*<td[^>]*>\s*<div>Keine Sätze zum Anzeigen</div>\s*</td>\s*</tr>\s*</tbody>',grid[1],re.I) and 'rgPager' not in s and 'rgInfoPart' not in s:
   return []
 while True:
  form,total,pages,records=catalog_page(s)
  if form.current!=previous+1:raise ValueError('Luettelon sivutus ei edennyt; hakua ei merkitä täydelliseksi')
  if expected is None:expected=(total,pages)
  if expected!=(total,pages):raise ValueError('Luettelo muuttui kesken haun; kokeile myöhemmin uudelleen')
  record_count+=records
  for link in links(s):
   link=link.replace('http://','https://').replace('www.liga-db.de/Turniere/','turniereklassisch.ringerdb.de/')
   if re.match(r'https://turniereklassisch\.ringerdb\.de/[A-Z]+/'+str(year)+r'/FI/[^/]+/index(?:FIN|ENG)\.htm$',link,re.I):
    urls.append(SOURCE_ALIASES.get(link,link))
  previous=form.current
  if previous==pages:break
  target=form.targets.get(previous+1)
  if not target or not form.fields.get('__VIEWSTATE'):raise ValueError('Luettelon seuraavaa sivua ei voitu avata')
  fields={**form.fields,'__EVENTTARGET':target,'__EVENTARGUMENT':''}
  s=get(u,fields)
 if record_count!=expected[0]:raise ValueError('Luettelon rivimäärä ei täsmää; kaikkia sivuja ei voitu varmistaa')
 if not urls:raise ValueError('Luettelosta ei löytynyt tuloslinkkejä. Lähteen rakenne voi olla muuttunut.')
 return sorted(set(urls))
def clean(value):
 return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',value))).strip()
def html_results(page,*,participant_only=False):
 groups=[];current=None
 for tr in re.findall(r'<tr\b[^>]*>(.*?)</tr>',page,re.I|re.S):
  cells=[clean(x) for x in re.findall(r'<td\b[^>]*>(.*?)</td>',tr,re.I|re.S)]
  if len(cells)<3:continue
  weight=re.fullmatch(r'(\d+(?:[.,]\d+)?)\s*kg',cells[0],re.I)
  if weight:
   count=re.fullmatch(r'(\d+) (?:Osallistujaa?|Participants?)',cells[2],re.I)
   if not count and cells[2]:raise ValueError('Painoluokan osallistujamäärää ei tunnistettu')
   current=dict(weight=weight[1].replace(',','.'),category=cells[1],count=int(count[1]) if count else None,rows=[],unranked=0,people=[],placeholders=0);groups.append(current)
  elif current:
   rank=re.fullmatch(r'(\d+)\.',cells[0])
   # Dq is an official non-numeric outcome, never a finishing place.
   nonnumeric=cells[0] in ['', '0.', '0'] or cells[0].casefold()=='dq'
   if rank and int(rank[1])>0 and cells[1] and cells[2]:current['rows'].append([cells[0],cells[1],cells[2]])
   elif nonnumeric and cells[1].casefold() in ['tyhjä','tyhja']:
    # An explicitly empty slot is not a wrestler with a missing placement.
    # Keep it in source-count checks, but never in results or identity matching.
    current['placeholders']+=1
    continue
   elif cells[0].lower()=='tyhjä':continue
   elif re.search(r'NR\d+\.htm',tr,re.I) or (len(cells)==3 and nonnumeric and cells[1] and cells[2]):
    if not nonnumeric or not cells[1] or not cells[2]:raise ValueError('Osallistujarivin rakennetta ei tunnistettu')
    current['unranked']+=1
   if (rank and int(rank[1])>0) or (nonnumeric and cells[1] and cells[2]):current['people'].append((cells[1].casefold(),cells[2].casefold()))
 for group in groups:
  if group['count'] is not None and len(group['rows'])+group['unranked']+group['placeholders']!=group['count']:raise ValueError('HTML-tulosmäärä ei täsmää painoluokassa '+group['weight'])
  if group['count'] is not None:
   uncertain=[row for row in group['rows'] if int(row[0][:-1])>group['count']]
   if uncertain:
    if not participant_only:raise ValueError('HTML-tuloslistan sijoitus ylittää lähteessä ilmoitetun osallistujamäärän')
    # A roster can identify already accepted participants without validating
    # its standings. Never expose these ranks to the placement importer.
    group['unverified_places']=uncertain
   group['count']-=group['placeholders']
 return groups

def confirmed_weight(group, pageurl, category_link, available_links):
 # The aggregate list may be stale while the individual weight list is final.
 if not group['unranked']:return group
 prefix=category_link.rsplit('/',1)[-1].removesuffix('tlges.htm')
 expected=prefix+group['weight']+'.htm'
 candidates=[link for link in available_links if link.rsplit('/',1)[-1]==expected]
 if len(set(candidates))!=1:return group
 weighturl=urllib.parse.urljoin(pageurl,candidates[0])
 # Do not lose the already validated other weights if a fallback is unavailable.
 try:groups=html_results(get(weighturl))
 except (OSError, ValueError):return group
 if len(groups)!=1:raise ValueError('Painoluokan erillisen tuloslistan rakenne on ristiriitainen')
 final=groups[0]
 if final['weight']!=group['weight'] or final['category'].casefold()!=group['category'].casefold():raise ValueError('Painoluokan erillinen tuloslista ei vastaa sarjaa')
 if final['unranked']:return group
 if final['count'] is None or final['count']!=group['count'] or len(final['rows'])!=group['count']:raise ValueError('Painoluokan erillisen tuloslistan osallistujamäärä ei täsmää')
 # Compare actual identities, not row order: final standings reorder entrants.
 people=lambda rows:sorted((clean(row[1]).casefold(),clean(row[2]).casefold()) for row in rows)
 if people(final['rows'])!=sorted(group['people']):raise ValueError('Painoluokan erillisen tuloslistan osallistujat eivät täsmää')
 return final

def confirm_category_weights(groups, pageurl, category_link, available_links):
 # A stale category heading must not hide independently confirmed standings.
 # Require every weight's own official list to agree, including all identities,
 # places and participant counts. A missing or conflicting page keeps the old
 # conservative omission; the category discrepancy is never marked resolved.
 prefix=category_link.rsplit('/',1)[-1].removesuffix('tlges.htm')
 for group in groups:
  expected=prefix+group['weight']+'.htm'
  candidates=[link for link in available_links if link.rsplit('/',1)[-1]==expected]
  if len(set(candidates))!=1:return False
  try:individual=html_results(get(urllib.parse.urljoin(pageurl,candidates[0])))
  except (OSError,ValueError):return False
  if len(individual)!=1:return False
  other=individual[0]
  signature=lambda rows:sorted(tuple(clean(c).casefold() for c in row) for row in rows)
  if any(other[k]!=group[k] for k in ['weight','category','count','unranked','people','placeholders']) or signature(other['rows'])!=signature(group['rows']):return False
 return bool(groups)

def tab_results(text, selected=None):
 # Read official result rows without turning a participant list into standings.
 groups=[];current=None;header=[];started=False
 for line in text.replace('\ufeff','',1).replace('\x00','').splitlines():
  if not line.strip():continue
  h=re.fullmatch(r'\s*(\d+(?:[.,]\d+)?)\s*kg\t([^\t]+)\t\((\d+) (?:Osallistujaa?|Participants?)\)\s*',line,re.I)
  if h:
   started=True
   key=(' '.join(h[2].split()).casefold(),h[1].replace(',','.'))
   if selected is not None and key not in selected:current=None;continue
   current=dict(weight=h[1].replace(',','.'),category=' '.join(h[2].split()),count=int(h[3]),rows=[],unranked=0,placeholders=0)
   if any(g['weight']==current['weight'] and g['category'].casefold()==current['category'].casefold() for g in groups):raise ValueError('Tekstitiedoston painoluokka toistuu')
   groups.append(current);continue
  if current is None:
   if not started:header.append(line.strip())
   continue
  cells=[c.strip() for c in line.split('\t')]
  while cells and not cells[0]:cells.pop(0)
  while cells and not cells[-1]:cells.pop()
  if cells and cells[0].casefold() in ['tyhjä','tyhja']:current['placeholders']+=1;continue
  if len(cells)==3 and re.fullmatch(r'[1-9]\d*\.',cells[0]) and cells[1] and cells[2]:
   if int(cells[0][:-1])>current['count']:raise ValueError('Tekstitiedoston sijoitus ylittää osallistujamäärän')
   if cells in current['rows']:raise ValueError('Tekstitiedoston tulosrivi toistuu')
   current['rows'].append(cells)
  elif len(cells)==2 and all(cells) or len(cells)==3 and cells[0].casefold() in ['dq','0','0.'] and cells[1] and cells[2]:current['unranked']+=1
  else:raise ValueError('Tekstitiedoston tulosrivin rakennetta ei tunnistettu')
 if not header or not groups:raise ValueError('Tekstitiedoston kilpailuotsikko tai painoluokat puuttuvat')
 for g in groups:
  if len(g['rows'])+g['unranked']+g['placeholders']!=g['count']:raise ValueError('Tekstitiedoston osallistujamäärä ei täsmää: '+g['category']+' '+g['weight'])
 return dict(title=header[0],details=next((line for line in header[1:] if re.search(r'\d{1,2}[./]\d{1,2}[./]20\d{2}',line)),''),groups=groups)

def usable_tab(text):
 active=False;found=False
 for line in text.splitlines():
  if not line.strip():continue
  if re.match(r'^\s*\d+(?:[.,]\d+)?\s*kg\s*\t',line,re.I):active=True;continue
  if not active:continue
  cells=[c.strip() for c in line.split('\t')]
  while cells and not cells[0]:cells.pop(0)
  if cells and cells[0].casefold() in ['tyhjä','tyhja']:continue
  if len(cells)!=3 or not re.fullmatch(r'[1-9]\d*\.',cells[0]) or not cells[1] or not cells[2]:return False
  found=True
 return active and found

def style_code(value,category=''):
 # Verified division labels, never an athlete's name or the event title.
 label=re.sub(r'[\s\-\u2010-\u2015]+',' ',value.casefold()).strip()
 base={'kr.room.':'greco','greco roman':'greco','greco roman style':'greco','vapaa':'freestyle','free style':'freestyle','freestyle':'freestyle','ww':'women','women wrestling':'women',"women's wrestling":'women','naispaini':'women'}.get(label)
 import unicodedata
 category=''.join(c for c in unicodedata.normalize('NFD',category.casefold()) if not unicodedata.combining(c))
 if base=='greco' or re.search(r'\b(?:gr|kr)\b|greco|kreikkalais|kr\.room',category):return 'greco'
 if base=='women':return base
 if re.search(r'\b(?:pojat|poikien|miehet|miesten|boys|men|herrar|pojkar|mixed)\b',category):return base
 if re.search(r'\bww(?=\d|\b)|\b(?:naiset|naisten|naispaini|women|woman|female|damer|kvinnor)\b',category):return 'women'
 return 'women' if base=='freestyle' and re.search(r'tytot|tyttojen|\b(?:girls|flickor)\b',category) else base

def empty_result_category(page, category_link):
 # LigaDB also publishes empty category templates without a participant count.
 # Recognise the complete empty template, never an arbitrary blank/error page.
 heading=re.search(r'<td\b[^>]*\bclass=["\']StdTitel["\'][^>]*>\s*Täyd\. tulosluettelo\s*<br\s*/?>\s*([^<]+)</td>',page,re.I)
 nav=re.search(r'<div\b[^>]*\bid=["\']GewichtLinkBlock_\d+["\'][^>]*>(.*?)</div>',page,re.I|re.S)
 if not heading or not nav or not re.search(r'\bid=["\']tvwErgebnisfuss["\']',page,re.I):return None
 if len(re.findall(r'<table\b',page,re.I))!=2 or len(re.findall(r'<tr\b',page,re.I))!=5:return None
 if clean(nav[1])!='Tuloslista Seurapisteet Ottelutulos Turnauspöytäkirja (PDF)':return None
 name=category_link.rsplit('/',1)[-1]
 if set(links(nav[1]))!={name,name.removesuffix('tlges.htm')+'mw.htm'}:return None
 if re.search(r'\bNR\d+\.htm|\d+(?:[.,]\d+)?\s*kg\b',page,re.I):return None
 category=clean(heading[1])
 return category if category and not re.search(r'\(\d+ (?:Osallistujaa?|Participants?)\)',category,re.I) else None

def competition(url):
 url=SOURCE_ALIASES.get(url,url)
 if not re.fullmatch(r'https://turniereklassisch\.ringerdb\.de/[A-Z]+/\d{4}/FI/[^/?#]+/index(?:FIN|ENG)\.htm',url):raise ValueError('Kilpailuosoite ei kelpaa')
 if int(url.split('/')[4]) not in available():raise ValueError('Lähteen vuosi ei kelpaa')
 s=get(url);alllinks=links(s);raw=[u for u in alllinks if '_tab.txt' in u]
 pages=[];generated=[];warnings=[];recovered=False;incomplete_categories=False;empty_categories=set();placeholder_rows=False
 for link in alllinks:
  if 'tlges.htm' not in link:continue
  pageurl=urllib.parse.urljoin(url,link);page=get(pageurl);plain=clean(page)
  m=re.search(r'(?:Täyd\. tulosluettelo|List of winners complete|Result list complete) (.*?) \((\d+) (?:Osallistujaa?|Participants?)\)',plain,re.I)
  groups=html_results(page)
  placeholder_rows=placeholder_rows or any(g['placeholders'] for g in groups)
  if m:
   # Age ranges can contain the same separator as the style suffix.
   # Split the header at its final separator, never inside '11 - 13v'.
   heading=m[1].rsplit(' - ',1)
   if len(heading)!=2:raise ValueError('Sarjaotsikon painimuotoa ei tunnistettu')
   category,style=heading;count=int(m[2])
  elif groups:
   if any(g['count'] is None for g in groups):raise ValueError('Osallistujamäärää ei ole ilmoitettu sarjalle eikä kaikille painoluokille')
   categories=set(g['category'] for g in groups)
   if len(categories)!=1:raise ValueError('HTML-sivun ikäluokat ovat ristiriidassa')
   category=next(iter(categories));count=sum(g['count']+g['placeholders'] for g in groups)
   # Only an explicit style word in the official category is accepted.
   style='Vapaa' if re.search(r'\bvapaa(?:paini)?\b',category,re.I) else 'Kr.room.' if re.search(r'\bkr[. ]|kreikkalais',category,re.I) else ''
  else:
   empty=empty_result_category(page,link)
   if empty:
    empty_categories.add(empty.casefold());continue
   raise ValueError('Sarjaluettelo on tyhjä tai sen rakenne ei kelpaa')
  code=style_code(style,category)
  if not code:raise ValueError('Painimuotoa ei ole ilmoitettu lähteessä: '+category)
  if any(g['category'].casefold()!=category.casefold() for g in groups):raise ValueError('Sarjan otsikko ja painoluokat eroavat')
  observed=sum(len(g['rows'])+g['unranked']+g['placeholders'] for g in groups)
  if observed!=count:
   # A conflicting category does not invalidate the other category pages.
   # Omit this entire category, never adjust its totals or invent placements.
   # Each weight must itself have a checked participant count before it can
   # be listed as omitted; structurally invalid pages still fail the import.
   if not groups or any(g['count'] is None for g in groups):raise ValueError('Sarjan ja painoluokkien osallistujamäärät eroavat')
   incomplete_categories=True
   reason='Sarjan osallistujamäärä '+str(count)+', tulosluettelossa '+str(observed)
   if count>observed and confirm_category_weights(groups,pageurl,link,links(page)):
    warnings.append(dict(category=category,weight='',included=sum(len(g['rows']) for g in groups),excluded=count-observed,unranked=0,source=pageurl,reason=reason+'; sijoitukset vahvistettu myös kaikkien painoluokkien omista tulosluetteloista. Eroa ei ole päätelty sijoitukseksi.'))
   else:
    warnings += [dict(category=category,weight=g['weight'],excluded=g['count'],unranked=g['unranked'],source=pageurl,reason=reason) for g in groups]
    continue
  for g in groups:
   if g['count'] is None:g['count']=len(g['rows'])+g['unranked']
  original_unranked=sum(g['unranked'] for g in groups)
  groups=[confirmed_weight(g,pageurl,link,links(page)) for g in groups]
  recovered=recovered or sum(g['unranked'] for g in groups)<original_unranked
  accepted=[]
  for g in groups:
   if g['unranked']:
    warnings.append(dict(category=category,weight=g['weight'],included=len(g['rows']),excluded=g['unranked'],unranked=g['unranked'],source=pageurl,reason='Osallistujilta puuttuu numeerinen sijoitus; vahvistetut sijoitukset on tuotu'))
   if g['rows']:accepted.append({**g,'count':len(g['rows'])})
  if accepted:
   pages.append(dict(category=category,style=code,count=sum(len(g['rows']) for g in accepted),url=pageurl));generated+=accepted
 # HTML is the fallback for sources that do not publish a tab-separated file.
 rawtext=None;rawurl=''
 if len(raw)==1:
  rawurl=urllib.parse.urljoin(url,raw[0])
  try:rawtext=get(rawurl)
  except Exception:rawtext=None
 # Additional friendship/superfinal standings may be published only in TXT.
 text_evidence=False
 if rawtext is not None:
  known={(g['category'].casefold(),g['weight']) for g in generated}
  noted={(w['category'].casefold(),w['weight']) for w in warnings}
  extra=set()
  for line in rawtext.splitlines():
   h=re.fullmatch(r'\s*(\d+(?:[.,]\d+)?)\s*kg\t([^\t]+)\t\((\d+) (?:Osallistujaa?|Participants?)\)\s*',line,re.I)
   if not h:continue
   category=' '.join(h[2].split());weight=h[1].replace(',','.')
   if category.casefold() in empty_categories:raise ValueError('Tyhjän sarjasivun ja tekstitiedoston tiedot eroavat: '+category)
   key=(category.casefold(),weight)
   if key not in known and key not in noted:
    if not (re.search(r'ystävyys',category,re.I) or re.fullmatch(r'super ?finaali',category,re.I)):raise ValueError('Tekstitiedoston sarjalle ei löytynyt vahvistettua HTML-tulosluetteloa: '+category)
    extra.add(key)
  if extra:
   address=urllib.parse.urlsplit(rawurl);origin=urllib.parse.urlsplit(url)
   if address.scheme!='https' or address.netloc!=origin.netloc or address.path.rsplit('/',1)[0]!=origin.path.rsplit('/',1)[0] or address.query or address.fragment:raise ValueError('Tekstitiedoston lähde ei kuulu kilpailuun')
   parsed=tab_results(rawtext,extra)
   official=re.search(r'<a\b[^>]*href\s*=\s*["\']index(?:FIN|ENG)\.htm["\'][^>]*>(.*?)</a>',s,re.I|re.S)
   parts=re.split(r'<br\s*/?>',official[1],flags=re.I) if official else []
   if len(parts)!=2 or [clean(parsed['title']),clean(parsed['details'])]!=list(map(clean,parts)):raise ValueError('Tekstitiedoston kilpailun nimi tai päivämäärä ei vastaa lähdesivua')
   for g in parsed['groups']:
    if (g['category'].casefold(),g['weight']) not in extra:continue
    if g['unranked']:warnings.append(dict(category=g['category'],weight=g['weight'],included=len(g['rows']),excluded=g['unranked'],unranked=g['unranked'],source=rawurl,reason='Tekstitiedostosta puuttuu numeerisia sijoituksia; ilmoitetut sijoitukset on tuotu'))
    if not g['rows']:continue
    generated.append({**g,'count':len(g['rows'])});text_evidence=True
    matches=[p for p in pages if p['category'].casefold()==g['category'].casefold()]
    if len(matches)>1:raise ValueError('Tekstisarjan lähdevastaavuus ei ole yksikäsitteinen')
    if matches:matches[0]['count']+=len(g['rows'])
    else:pages.append(dict(category=g['category'],style=style_code('',g['category'])or'unknown',count=len(g['rows']),url=rawurl,verification='official-txt'))
 if not pages:
  if incomplete_categories:raise ValueError('Sarjan ja painoluokkien osallistujamäärät eroavat; muita vahvistettuja sarjoja ei löytynyt')
  if warnings:raise ValueError('Tulosluetteloissa ei ole vielä vahvistettuja sijoituksia')
  if any(re.search(r'mld\d+\.htm$', u, re.I) for u in alllinks):raise ValueError('Lähteessä on vain osallistujalistat, ei vahvistettuja tuloksia')
  raise ValueError('Sarjakohtaisia tulosluetteloita ei löytynyt')
 if rawtext is not None and not warnings and not recovered and not placeholder_rows and not text_evidence and usable_tab(rawtext):
  parsed=tab_results(rawtext)
  header=re.search(r'<a\b[^>]*href\s*=\s*["\']index(?:FIN|ENG)\.htm["\'][^>]*>(.*?)</a>',s,re.I|re.S)
  parts=re.split(r'<br\s*/?>',header[1],flags=re.I) if header else []
  if len(parts)!=2 or [clean(parsed['title']),clean(parsed['details'])]!=list(map(clean,parts)):raise ValueError('Tekstitiedoston kilpailun nimi tai päivämäärä ei vastaa HTML-lähdettä')
  # RingerDB renders the same country suffix as 'Club (FIN)' in HTML
  # and 'Club FIN' in TXT. Keep every country letter and all other fields;
  # only these terminal parentheses are presentation, not a result change.
  def club_key(value):return re.sub(r'\s+\(([A-Za-z]{3})\)$',r' \1',clean(value)).casefold()
  def name_key(value):return re.sub(r'\(([1-9]\d*)\)$',r'\1',clean(value)).casefold()
  signature=lambda groups:sorted((g['category'].casefold(),g['weight'],sorted((clean(row[0]).casefold(),name_key(row[1]),club_key(row[2])) for row in g['rows'])) for g in groups)
  if signature(parsed['groups'])!=signature(generated):raise ValueError('Tekstitiedoston osallistujat tai sijoitukset ovat ristiriidassa HTML-tuloslistan kanssa; tarkista lähde')
  text=rawtext
 else:
  header=re.search(r'<a\b[^>]*href\s*=\s*["\']index(?:FIN|ENG)\.htm["\'][^>]*>(.*?)</a>',s,re.I|re.S)
  if not header:raise ValueError('Kilpailun nimeä ja päivämäärää ei tunnistettu')
  parts=re.split(r'<br\s*/?>',header[1],flags=re.I)
  if len(parts)!=2:raise ValueError('Kilpailun otsikon rakenne ei kelpaa')
  title,details=map(clean,parts)
  if not title or not re.search(r'\d{1,2}[./]\d{1,2}[./]20\d{2}',details):raise ValueError('Kilpailun päivämäärä puuttuu')
  lines=[title,details,'']
  for group in generated:
   lines.append(group['weight']+' kg\t'+group['category']+'\t('+str(group['count'])+' Osallistujaa)')
   lines += ['\t'+'\t'.join(row) for row in group['rows']]
  text='\n'.join(lines);rawurl=rawurl if text_evidence else ''
 return dict(text=text,source=url,textSource=rawurl,pages=pages,warnings=warnings)
boundary_spec=importlib.util.spec_from_file_location('paini_local_http',pathlib.Path(__file__).with_name('local-http.py'));boundary=importlib.util.module_from_spec(boundary_spec);boundary_spec.loader.exec_module(boundary)
class Handler(boundary.LocalBoundary,http.server.SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
 def log_message(self,*args):pass
 def do_GET(self):
  parsed=urllib.parse.urlparse(self.path)
  if parsed.path.startswith('/api/'):
   try:
    q=urllib.parse.parse_qs(parsed.query)
    if parsed.path=='/api/catalog':result=catalog(int(q['year'][0]))
    elif parsed.path=='/api/competition':result=competition(q['url'][0])
    else:raise ValueError('Tuntematon toiminto')
    body=json.dumps(result,ensure_ascii=False).encode();self.send_response(200)
   except Exception as e:body=json.dumps({'error':str(e)},ensure_ascii=False).encode();self.send_response(400)
   self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(body);return
  super().do_GET()
def main():
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler);u=f'http://127.0.0.1:{server.server_port}/automaattihaku.html';print('Avaa selaimessa:',u,flush=True);threading.Timer(1,lambda:webbrowser.open(u)).start()
 try:server.serve_forever()
 except KeyboardInterrupt:pass
 finally:server.server_close()
if __name__=='__main__':main()
