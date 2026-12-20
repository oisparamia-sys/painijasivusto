import datetime,gzip,importlib.util,json,pathlib,sqlite3,tempfile,unittest
HERE=pathlib.Path(__file__).parent
s=importlib.util.spec_from_file_location('feed',''+str(HERE/'competition-feed.py'));F=importlib.util.module_from_spec(s);s.loader.exec_module(F)
class Reader:
 def __init__(self):self.fail=False;self.winner='red';self.catalog_id='a'*24
 def catalog(self):return {'competitions':[{'id':self.catalog_id}]}
 def snapshot(self,key):
  if self.fail:raise OSError('offline')
  return {'version':1,'competition':{'id':key,'title':'Test','date':'2026-12-05','sourceUrl':'https://turniereklassisch.ringerdb.de/FT/2026/FI/test/indexFIN.htm'},'checkedAt':'2026-12-02T00:00:00Z','matches':[{'id':'one','number':1,'red':{'name':'A','club':'Seura A'},'blue':{'name':'B','club':'Seura B'},'state':'finished','winner':self.winner,'result':'PV','points':'2:0'}],'participants':[],'stale':False}
class Feed(unittest.TestCase):
 def test_saved_snapshot_survives_weekend_end_and_calendar_only_exports(self):
  import contextlib,copy,types
  from unittest.mock import patch
  with tempfile.TemporaryDirectory()as tmp,sqlite3.connect(':memory:')as db:
   db.executescript("create table metadata(key text,value text);insert into metadata values('revision','core');insert into metadata values('results_revision','results');create table live_documents(id text,payload text);")
   key='a'*24;event={'id':key,'title':'Completed event','origin':'live','group':'ongoing','date':'2026-12-12'}
   stored={'version':1,'coreRevision':'core','competition':event.copy(),'checkedAt':'2026-12-13T15:34:17Z','entriesCheckedAt':'2026-12-11T02:34:00Z','registrationCount':883,'stale':False,'issues':['Source remains partial'],'matches':[{'id':'accepted','number':556,'winner':'blue','points':'0:6','numberSource':'https://example.test/official'}],'participants':[{'id':'entry'}]}
   db.execute('insert into live_documents values (?,?)',(key,json.dumps(stored)))
   service=types.SimpleNamespace(root=pathlib.Path(tmp),database=lambda:contextlib.nullcontext(db))
   historical={'id':'b'*24,'origin':'accepted','group':'finished'}
   with patch.object(F.INDEX,'core',return_value={}):
    # The same collector exports both Sunday live data and Monday's accepted
    # results/calendar. A date/state transition must never drop saved details.
    for group,origin in [('ongoing','live'),('finished','accepted'),('finished','accepted')]:
     event.update(group=group,origin=origin)
     catalog={'version':1,'competitions':[event,historical]}
     F.export_public(service,catalog)
     result=json.loads((service.root/'kisat-public.json').read_text())
     expected=copy.deepcopy(stored);expected.update(competition=event,sourceDocuments=[])
     self.assertEqual(result['snapshots'][key],expected)
     self.assertNotIn(historical['id'],result['snapshots'])
   self.assertEqual(json.loads(db.execute('select payload from live_documents').fetchone()[0]),stored)
 def test_common_database_preserves_accepted_tables_and_queues_changed_results(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);file=root/'seed.sqlite';db=sqlite3.connect(file);db.executescript("create table metadata(key text,value text);insert into metadata values('revision','accepted');create table athletes(id text primary key,name text);create table placements(id text primary key,competition_id text,athlete_id text,name text,club text);create table matches(id text);insert into matches values('accepted-match');");db.commit();db.close();(root/'tietokanta.sqlite.gz').write_bytes(gzip.compress(file.read_bytes()))
   reader=Reader();service=F.Collector(root,reader);a=service.snapshot(reader.catalog_id);unchanged=service.snapshot(reader.catalog_id);self.assertFalse(unchanged['stale']);reader.winner='blue';b=service.snapshot(reader.catalog_id);self.assertEqual(b['matches'],a['matches']);self.assertTrue(b['stale'])
   with F.S.connection(root)as db:self.assertEqual(db.execute('select * from matches').fetchall(),[('accepted-match',)]);self.assertEqual(db.execute('select count(*) from live_review').fetchone()[0],1)
   # A new accepted database revision must retain live history and review entries.
   db=sqlite3.connect(file);db.execute("insert into matches values('new-accepted-match')");db.commit();db.close();(root/'tietokanta.sqlite.gz').write_bytes(gzip.compress(file.read_bytes()))
   self.assertIsNotNone(service.stored(reader.catalog_id))
   with F.S.connection(root)as db:self.assertEqual(db.execute('select count(*) from live_review').fetchone()[0],1);self.assertEqual(db.execute('select count(*) from matches').fetchone()[0],2)
   reader.fail=True;c=service.snapshot(reader.catalog_id);self.assertEqual(c['matches'],a['matches']);self.assertTrue(c['stale'])
   with self.assertRaises(ValueError):service.snapshot('b'*24)
 def test_independent_collectors_reuse_source_evidence_and_refresh_unchanged_content_once(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);file=root/'seed.sqlite';db=sqlite3.connect(file);db.executescript("create table metadata(key text,value text);insert into metadata values('revision','accepted');create table athletes(id text primary key,name text);create table placements(id text primary key,competition_id text,athlete_id text,name text,club text);create table matches(id text);");db.commit();db.close();(root/'tietokanta.sqlite.gz').write_bytes(gzip.compress(file.read_bytes()))
   calls=[];html=(HERE/'fixtures/live-bouts/catalog.html').read_text()
   def fetch(url):calls.append(url);return html
   def reader():return F.L.Reader(fetch,lambda:datetime.date(2026,12,1))
   F.Collector(root,reader()).catalog();F.Collector(root,reader()).catalog();self.assertEqual(len(calls),1)
   service=F.Collector(root,reader())
   with service.database()as db:db.execute("update live_source_cache set checked_at='2020-01-01T00:00:00+00:00'")
   service.catalog();F.Collector(root,reader()).catalog();self.assertEqual(len(calls),2)
   with F.S.connection(root)as db:self.assertEqual(db.execute('select count(*) from source_versions').fetchone()[0],1)
 def test_export_after_new_source_evidence_keeps_core_and_live_rows_in_one_revision(self):
  from unittest.mock import patch
  import hashlib
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);data={'athleteRegistry':{'athletes':[{'id':'a','name':'A'}]},'competitions':[{'source':'event','title':'Test','details':'2026','rows':[{'resultId':'r','athleteId':'a','name':'A','club':'Club','category':'U17','weight':'50','place':1}]}]};bouts={'participants':[],'matches':[],'issues':[],'excluded':[]}
   (root/'data.js').write_text('window.PAINI_SHARED_DATA = '+json.dumps(data)+';');(root/'ottelut-data.js').write_text('window.PAINI_BOUTS_DATA = '+json.dumps(bouts)+';');archive=root/'tietovarasto';archive.mkdir();history=archive/'lahdehistoria.jsonl';history.write_text('');F.S.build(root)
   cycle=[0]
   def scan(service):
    cycle[0]+=1
    with service.database()as db:
     db.execute('insert or replace into live_competitions values (?,?,?,?,?,?,?)',('c'*24,'Future','2026-12-05','https://example.test/event',1,'2026-12-04T06:00:00Z','upcoming'));db.execute('insert or replace into live_participants values (?,?,?,?,?,?,?,?)',('p','c'*24,'A','Club','U17','50','a','https://example.test/event'));db.execute('insert or replace into live_review values (?,?,?,?,?,?)',('review','c'*24,'pending',None,'{}','2026-12-04T06:00:00Z'))
    raw=('new source evidence '+str(cycle[0])).encode();digest=hashlib.sha256(raw).hexdigest();blob='source-'+str(cycle[0])+'.gz';(archive/blob).write_bytes(gzip.compress(raw));history.write_text(history.read_text()+json.dumps({'id':'new-source-'+str(cycle[0]),'source':'https://example.test/event','sha256':digest,'blob':blob})+'\n');return {'competitions':1,'participants':1}
   with patch.object(F.Collector,'collect_due',scan),patch('source_http.open_source',side_effect=AssertionError('unexpected network')):
    for _ in range(2):self.assertEqual(F.collect(root,export=True)['participants'],1)
   saved=F.S.read(root);self.assertEqual(saved['data'],data);self.assertEqual(saved['bouts'],bouts);self.assertEqual(saved['metadata']['archive_sha256'],hashlib.sha256(history.read_bytes()).hexdigest());self.assertEqual(json.loads((root/'kisat-public.json').read_text())['resultsRevision'],saved['metadata']['results_revision'])
   with F.S.connection(root)as db:
    self.assertEqual(db.execute('select count(*) from live_participants').fetchone()[0],1);self.assertEqual(db.execute('select count(*) from live_review').fetchone()[0],1);self.assertEqual(db.execute('select count(*) from source_versions').fetchone()[0],2);self.assertEqual(db.execute('pragma integrity_check').fetchone()[0],'ok');self.assertEqual(db.execute('pragma foreign_key_check').fetchall(),[])
 def test_registration_parser_keeps_a_real_source_count_and_rejects_mismatches(self):
  page='<table><tr><td class="StdTitel">60 kg</td><td>Senior</td><td>(1 Meld.)</td></tr><tr><td></td><td>Aino</td><td>Seura</td></tr></table>'
  rows=F.L.parse_entries(page,'https://turniereklassisch.ringerdb.de/FT/2026/FI/test/ENG1mld60.htm','60');self.assertEqual(len(rows),1);self.assertEqual(rows[0]['name'],'Aino')
  duplicated=page.replace('(1 Meld.)','(2 Meld.)').replace('</table>','<tr><td></td><td>Aino</td><td>Seura</td></tr></table>');dupes=F.L.parse_entries(duplicated,'https://test/entries','60');self.assertEqual(len({p['id'] for p in dupes}),2)
  with self.assertRaises(ValueError):F.L.parse_entries(page.replace('(1 Meld.)','(2 Meld.)'),'https://test/entries','60')
 def test_numbered_metadata_uses_exact_archived_evidence_and_never_changes_outcomes(self):
  import contextlib,copy,types
  url='https://turniereklassisch.ringerdb.de/FT/2026/FI/test/FIN1KF0001.htm'
  page=(HERE/'fixtures/live-bouts/completed-list.html').read_bytes().decode('cp1252');rows,_=F.L.parse_list(page,url,'')
  row=next(r for r in rows if r['state']=='finished')
  with sqlite3.connect(':memory:')as db:
   db.executescript('create table source_versions(id text,source text,sha256 text,fetched_at text);create table source_blobs(sha256 text,content_gzip blob);')
   db.execute('insert into source_versions values (?,?,?,?)',('source',url,'digest','2026-12-13T00:00:00Z'));db.execute('insert into source_blobs values (?,?)',('digest',gzip.compress(page.encode())))
   service=types.SimpleNamespace(database=lambda:contextlib.nullcontext(db),parse_numbered=F.L.parse_list,_core_revision='test')
   match={**copy.deepcopy(row),'id':'accepted','comparisonSource':url,'number':None,'result':row['result'].split(' ')[0],'round':row['round'].split(' ',1)[-1],'points':''.join(row['points'].split())}
   for color,ident in [('red','r'),('blue','b')]:match[color]['resultId']=ident
   people={match[color]['resultId']:row[color] for color in ['red','blue']};before=copy.deepcopy(match)
   result=F.INDEX.numbered_metadata(service,[match],people)[0];self.assertEqual(result['number'],row['number']);self.assertEqual(result['numberSource'],url)
   for field in before:
    if field!='number':self.assertEqual(result[field],before[field],field)
   for field,value in [('points','999:999'),('round','Different round'),('winner','blue' if row['winner']=='red'else'red')]:
    bad=copy.deepcopy(before);bad[field]=value;self.assertIsNone(F.INDEX.numbered_metadata(service,[bad],people)[0]['number'])
   service._numbered_cache={};service.parse_numbered=lambda *args:([row,row],[])
   self.assertIsNone(F.INDEX.numbered_metadata(service,[copy.deepcopy(before)],people)[0]['number'])
 def test_numbered_metadata_accepts_only_terminal_country_parentheses_and_unique_unchanged_bouts(self):
  import contextlib,copy,types
  url='https://turniereklassisch.ringerdb.de/FT/2026/FI/test/ENG1KF0001.htm'
  page=(HERE/'fixtures/live-bouts/completed-list.html').read_bytes().decode('cp1252');rows,_=F.L.parse_list(page,url,'')
  row=copy.deepcopy(next(r for r in rows if r['state']=='finished'))
  for color in ['red','blue']:row[color]['club']='Club '+color+' (FIN)'
  with sqlite3.connect(':memory:')as db:
   db.executescript('create table source_versions(id text,source text,sha256 text,fetched_at text);create table source_blobs(sha256 text,content_gzip blob);')
   db.execute('insert into source_versions values (?,?,?,?)',('source',url,'digest','2026-12-13T00:00:00Z'));db.execute('insert into source_blobs values (?,?)',('digest',gzip.compress(page.encode())))
   def run(candidates,people,change=None):
    service=types.SimpleNamespace(database=lambda:contextlib.nullcontext(db),parse_numbered=lambda *args:(copy.deepcopy(candidates),[]),_core_revision='test')
    match={**copy.deepcopy(row),'id':'accepted','comparisonSource':url,'number':None,'result':row['result'].split(' ')[0],'round':row['round'].split(' ',1)[-1],'points':''.join(row['points'].split())}
    for color,ident in [('red','r'),('blue','b')]:match[color]['resultId']=ident
    if change:change(match)
    before=copy.deepcopy(match);result=F.INDEX.numbered_metadata(service,[match],people)[0]
    for field in before:
     if field!='number':self.assertEqual(result[field],before[field],field)
    return result
   people={ident:{**copy.deepcopy(row[color]),'club':'Club '+color+' FIN'}for color,ident in [('red','r'),('blue','b')]};original=copy.deepcopy(people)
   self.assertEqual(run([row],people)['number'],row['number']);self.assertEqual(people,original)
   reverse=copy.deepcopy(row)
   for color in ['red','blue']:reverse[color]['club']='Club '+color+' FIN'
   parens={ident:copy.deepcopy(row[color])for color,ident in [('red','r'),('blue','b')]}
   self.assertEqual(run([reverse],parens)['number'],row['number'])
   for value in ['Club red EST','Club red','Other club FIN','Club (FIN) red','Club red FIN junior']:
    bad=copy.deepcopy(people);bad['r']['club']=value
    with self.subTest(club=value):self.assertIsNone(run([row],bad)['number'])
   bad=copy.deepcopy(people);bad['r']['name']='Different wrestler';self.assertIsNone(run([row],bad)['number'])
   for field,value in [('points','999:999'),('round','Different round'),('category','Different category'),('weight','999'),('winner','blue'if row['winner']=='red'else'red')]:
    with self.subTest(field=field):self.assertIsNone(run([row],people,lambda m:m.update({field:value}))['number'])
   self.assertIsNone(run([row,row],people)['number'])
   contextual=copy.deepcopy(people)
   for p in contextual.values():p.update(category=row['category'],weight=row['weight'])
   no_header={**copy.deepcopy(row),'category':''}
   self.assertEqual(run([no_header],contextual)['number'],row['number'])
   self.assertIsNone(run([no_header],people)['number'])
   ambiguous=copy.deepcopy(contextual)
   for ident in ['r','b']:ambiguous[ident+'other']={**ambiguous[ident],'category':'Another category'}
   self.assertIsNone(run([no_header],ambiguous)['number'])
   wrong=copy.deepcopy(contextual);wrong['r']['weight']='999';self.assertIsNone(run([no_header],wrong)['number'])
   for color in ['red','blue']:
    swedish=copy.deepcopy(row);swedish[color]['club']='Club '+color+' (SWE)';swedish_people=copy.deepcopy(people);swedish_people['r' if color=='red'else'b']['club']='Club '+color+' SWE'
    self.assertEqual(run([swedish],swedish_people)['number'],row['number'])

if __name__=='__main__':unittest.main()
