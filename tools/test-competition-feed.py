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
 def test_registration_parser_keeps_a_real_source_count_and_rejects_mismatches(self):
  page='<table><tr><td class="StdTitel">60 kg</td><td>Senior</td><td>(1 Meld.)</td></tr><tr><td></td><td>Aino</td><td>Seura</td></tr></table>'
  rows=F.L.parse_entries(page,'https://turniereklassisch.ringerdb.de/FT/2026/FI/test/ENG1mld60.htm','60');self.assertEqual(len(rows),1);self.assertEqual(rows[0]['name'],'Aino')
  duplicated=page.replace('(1 Meld.)','(2 Meld.)').replace('</table>','<tr><td></td><td>Aino</td><td>Seura</td></tr></table>');dupes=F.L.parse_entries(duplicated,'https://test/entries','60');self.assertEqual(len({p['id'] for p in dupes}),2)
  with self.assertRaises(ValueError):F.L.parse_entries(page.replace('(1 Meld.)','(2 Meld.)'),'https://test/entries','60')
if __name__=='__main__':unittest.main()
