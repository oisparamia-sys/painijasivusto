"""Read-only health check of the published site and the shared SQLite snapshot."""
import argparse,datetime,gzip,hashlib,json,pathlib,sqlite3,tempfile,urllib.request,os
BASE='https://oisparamia-sys.github.io/painijasivusto/'
WORKFLOWS={'kilpailuhaku.yml','calendar-import.yml','mobile-tests.yml'}
def read(url,limit,token=None):
 headers={'User-Agent':'Painija health check','Accept':'application/vnd.github+json' if token else '*/*'}
 if token:headers['Authorization']='Bearer '+token;headers['X-GitHub-Api-Version']='2026-03-10'
 with urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=45) as response:
  raw=response.read(limit+1)
  if len(raw)>limit:raise ValueError('Response limit exceeded')
  return raw
def check(root='.',base=BASE,fetch=read):
 root=pathlib.Path(root);checks=[]
 manifests={name:json.loads(fetch(base+name,16*1024*1024)) for name in ['aineisto-manifest.json','calendar-manifest.json','kisat-public.json']}
 results=manifests['aineisto-manifest.json'];calendar=manifests['calendar-manifest.json'];feed=manifests['kisat-public.json']
 checks.append({'name':'results-manifest','ok':results.get('version')==2 and isinstance(results.get('files'),dict)})
 for name,descriptor in results.get('files',{}).items():
  file=descriptor.get('file','');expected=descriptor.get('sha256','')
  if file not in {'tulokset/index.json','ottelut-public.json','kattavuus.json','kattavuushistoria.json','etusivu-aineisto.json'}:raise ValueError('Unsafe manifest reference')
  checks.append({'name':name+'-hash','ok':hashlib.sha256(fetch(base+file,32*1024*1024)).hexdigest()==expected})
 checks.append({'name':'calendar-manifest','ok':calendar.get('version')==1 and calendar.get('file')=='calendar-data.json' and hashlib.sha256(fetch(base+'calendar-data.json',16*1024*1024)).hexdigest()==calendar.get('sha256')})
 checks.append({'name':'competition-version','ok':feed.get('version')==1 and feed.get('resultsRevision')==results.get('databaseRevision')})
 html=fetch(base,1024*1024).decode();checks.append({'name':'public-app','ok':'nav-home' in html and 'nav-kisat' in html and 'private-preview.js' not in html})
 with tempfile.TemporaryDirectory() as tmp:
  file=pathlib.Path(tmp)/'database.sqlite'
  with gzip.open(root/'tietokanta.sqlite.gz','rb') as stream:raw=stream.read(256*1024*1024+1)
  if len(raw)>256*1024*1024:raise ValueError('Database size limit exceeded')
  file.write_bytes(raw)
  with sqlite3.connect(file) as db:
   checks.append({'name':'sqlite-integrity','ok':db.execute('pragma integrity_check').fetchone()[0]=='ok' and not db.execute('pragma foreign_key_check').fetchall()})
   counts={table:db.execute('select count(*) from '+table).fetchone()[0] for table in ['athletes','competitions','placements','matches','calendar_events']}
 token=os.environ.get('GITHUB_TOKEN');history=[]
 if token:
  for workflow in sorted(WORKFLOWS):
   value=json.loads(fetch('https://api.github.com/repos/oisparamia-sys/painijasivusto/actions/workflows/'+workflow+'/runs?per_page=20',2*1024*1024,token))
   for run in value.get('workflow_runs',[]):history.append({key:run.get(key) for key in ['id','name','status','conclusion','created_at','updated_at','html_url']})
 history.sort(key=lambda r:r.get('created_at') or '',reverse=True)
 return {'version':1,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'ok':all(c['ok'] for c in checks),'checks':checks,'database':counts,'runs':history[:60]}
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',default='.');p.add_argument('--base',default=BASE);a=p.parse_args()
 try:value=check(a.root,a.base)
 except Exception as error:value={'version':1,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'ok':False,'checks':[{'name':'health-check','ok':False,'error':type(error).__name__}],'database':{},'runs':[]}
 pathlib.Path(a.root,'toimintakunto.json').write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({'ok':value['ok'],'checks':value['checks']}))
