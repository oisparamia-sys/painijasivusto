"""Keep exact fetched LigaDB result pages once per URL/content version."""
import gzip,hashlib,json,os,pathlib,threading,datetime,urllib.parse
_lock=threading.Lock()
_seen=None

def archive_response(url,raw,*,fetched_at=None):
 global _seen
 root=os.environ.get('PAINI_SOURCE_ARCHIVE')
 if not root or urllib.parse.urlsplit(url).hostname!='turniereklassisch.ringerdb.de':return
 # Recovery of an exact old Git evidence blob must retain its original
 # observation time; importing it today is not a new successful source check.
 if fetched_at is not None:
  try:observed=datetime.datetime.fromisoformat(fetched_at.replace('Z','+00:00'))
  except (AttributeError,TypeError,ValueError):raise ValueError('Lähdehavainnon ajankohta ei kelpaa')
  if observed.tzinfo is None or observed>datetime.datetime.now(datetime.timezone.utc):raise ValueError('Lähdehavainnon ajankohta ei kelpaa')
 captured=fetched_at or datetime.datetime.now(datetime.timezone.utc).isoformat()
 digest=hashlib.sha256(raw).hexdigest();key=hashlib.sha256((url+'\n'+digest).encode()).hexdigest()
 directory=pathlib.Path(root);index=directory/'lahdehistoria.jsonl'
 with _lock:
  if _seen is None:
   _seen=set()
   if index.exists():
    for line in index.read_text(encoding='utf-8').splitlines():
     if line:_seen.add(json.loads(line)['id'])
  if key in _seen:return
  blob=directory/'lahteet'/(digest+'.gz');blob.parent.mkdir(parents=True,exist_ok=True)
  if not blob.exists():
   temporary=blob.with_suffix('.tmp');temporary.write_bytes(gzip.compress(raw,mtime=0));temporary.replace(blob)
  with index.open('a',encoding='utf-8') as stream:stream.write(json.dumps({'id':key,'source':url,'sha256':digest,'blob':'lahteet/'+digest+'.gz','bytes':len(raw),'fetchedAt':captured},ensure_ascii=False,separators=(',',':'))+'\n')
  _seen.add(key)
