import gzip,hashlib,importlib.util,json,pathlib,sqlite3,tempfile,unittest
s=importlib.util.spec_from_file_location('health',pathlib.Path(__file__).with_name('ops-health.py'));H=importlib.util.module_from_spec(s);s.loader.exec_module(H)
class Health(unittest.TestCase):
 def fixture(self):
  temporary=tempfile.TemporaryDirectory();self.addCleanup(temporary.cleanup);root=pathlib.Path(temporary.name);file=root/'db';db=sqlite3.connect(file)
  for table in ['athletes','competitions','placements','matches','calendar_events']:db.execute('create table '+table+'(id text)');db.execute('insert into '+table+' values (?)',('one',))
  db.commit();db.close();(root/'tietokanta.sqlite.gz').write_bytes(gzip.compress(file.read_bytes()));index=b'{}';calendar=b'{"version":1,"events":[]}'
  responses={'':b'<nav id="nav-home"></nav><button id="nav-kisat"></button>','tulokset/index.json':index,'calendar-data.json':calendar,'aineisto-manifest.json':json.dumps({'version':2,'databaseRevision':'a'*64,'files':{'results':{'file':'tulokset/index.json','sha256':hashlib.sha256(index).hexdigest()}}}).encode(),'calendar-manifest.json':json.dumps({'version':1,'file':'calendar-data.json','sha256':hashlib.sha256(calendar).hexdigest()}).encode(),'kisat-public.json':json.dumps({'version':1,'resultsRevision':'a'*64}).encode()}
  return root,responses
 def test_healthy_shared_database_and_published_versions(self):
  root,responses=self.fixture();report=H.check(root,'https://test/',lambda url,limit:responses[url.removeprefix('https://test/')]);self.assertTrue(report['ok']);self.assertEqual(report['database']['matches'],1)
 def test_mixed_results_feed_or_bad_hash_is_reported(self):
  root,responses=self.fixture();responses['kisat-public.json']=b'{"version":1,"resultsRevision":"wrong"}';responses['tulokset/index.json']=b'tampered';report=H.check(root,'https://test/',lambda url,limit:responses[url.removeprefix('https://test/')]);self.assertFalse(report['ok']);self.assertEqual(sum(not c['ok'] for c in report['checks']),2)
 def test_private_shell_never_passes_public_health(self):
  root,responses=self.fixture();responses['']=b'nav-home nav-kisat private-preview.js';self.assertFalse(H.check(root,'https://test/',lambda url,limit:responses[url.removeprefix('https://test/')])['ok'])
if __name__=='__main__':unittest.main()
