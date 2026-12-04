import importlib.util,pathlib,tempfile,json,gzip,hashlib,unittest
spec=importlib.util.spec_from_file_location('database',pathlib.Path(__file__).with_name('shared-database.py'));D=importlib.util.module_from_spec(spec);spec.loader.exec_module(D)
class SharedDatabase(unittest.TestCase):
 def fixture(self,root):
  data={'version':1,'athleteRegistry':{'athletes':[{'id':'a','name':'A'},{'id':'b','name':'B'}],'history':[{'old':'keep'}]},'competitions':[{'source':'event','title':'Test','details':'2020','rows':[{'resultId':i,'athleteId':i,'name':i,'club':'Club','category':'U17','weight':'50','place':n} for n,i in enumerate(['a','b'],1)]}]}
  bouts={'participants':[{'resultId':i,'athleteId':i,'competition':'event'} for i in ['a','b']],'matches':[{'id':'m','competition':'event','red':'a','blue':'b','winner':'a','code':'PV','points':[4,2],'round':'1'}],'issues':[{'source':'source','reason':'Missing'}],'excluded':[]}
  (root/'data.js').write_text('window.PAINI_SHARED_DATA = '+json.dumps(data)+';');(root/'ottelut-data.js').write_text('window.PAINI_BOUTS_DATA = '+json.dumps(bouts)+';');return data,bouts
 def test_calendar_is_in_the_same_database_and_changes_do_not_rewrite_results(self):
  with tempfile.TemporaryDirectory() as temporary:
   root=pathlib.Path(temporary);data,bouts=self.fixture(root)
   event={'id':'painiliitto-1-0r','title':'Arvo Haavisto','start':'2026-12-05','end':'2026-12-05','location':'Ilmajoki','category':'international','status':'scheduled','sourceUrl':'https://www.painiliitto.fi/events/test/','links':[{'href':'event'}]}
   calendar={'version':1,'events':[event]};(root/'calendar-data.json').write_text(json.dumps(calendar));first=D.build(root)
   self.assertEqual(D.read(root)['calendar'],calendar);self.assertEqual(D.rows(root,'calendar_events',query='haavisto')['count'],1)
   with D.connection(root)as db:self.assertEqual(db.execute('select competition_id from calendar_events').fetchone()[0],'event')
   calendar['events'][0]['status']='cancelled';(root/'calendar-data.json').write_text(json.dumps(calendar));second=D.build(root);self.assertNotEqual(first['revision'],second['revision']);self.assertEqual(D.read(root)['data'],data);self.assertEqual(D.read(root)['bouts'],bouts)
   with D.connection(root)as db:self.assertEqual(db.execute('select status from calendar_events').fetchone()[0],'cancelled');self.assertEqual(db.execute('pragma integrity_check').fetchone()[0],'ok')
 def test_roundtrip_and_read_only_browsing(self):
  with tempfile.TemporaryDirectory() as temporary:
   root=pathlib.Path(temporary);data,bouts=self.fixture(root);D.build(root);saved=D.read(root);self.assertEqual(saved['data'],data);self.assertEqual(saved['bouts'],bouts);self.assertEqual(D.rows(root,'matches')['rows'][0][6],'[4,2]');self.assertEqual(D.rows(root,'placements',query='Club')['count'],2);self.assertEqual(D.rows(root,'athlete_stats')['rows'][0][4],1)
   with D.connection(root) as db:
    with self.assertRaises(Exception):db.execute('delete from placements')
   with self.assertRaises(ValueError):D.rows(root,'placements;drop table matches')
 def test_unicode_search_and_cache_invalidation(self):
  with tempfile.TemporaryDirectory() as temporary:
   root=pathlib.Path(temporary);data,bouts=self.fixture(root);data['competitions'][0]['title']='Äänekoski';data['athleteRegistry']['athletes'][0]['name']='Ömer';data['competitions'][0]['rows'][0]['name']='Ömer'
   (root/'data.js').write_text('window.PAINI_SHARED_DATA = '+json.dumps(data)+';');D.build(root)
   cached=D.cached_database(root);mtime=cached.stat().st_mtime_ns
   self.assertEqual(D.rows(root,'athletes',query='ömer')['count'],1);self.assertEqual(D.rows(root,'competitions',query='äänekoski')['count'],1)
   self.assertEqual(D.cached_database(root),cached);self.assertEqual(cached.stat().st_mtime_ns,mtime)
   data['athleteRegistry']['athletes'][0]['name']='Uusi';(root/'data.js').write_text('window.PAINI_SHARED_DATA = '+json.dumps(data)+';');D.build(root)
   self.assertNotEqual(D.cached_database(root),cached);self.assertEqual(D.rows(root,'athletes',query='ömer')['count'],0)
 def test_competition_count_sorting_and_page_bounds(self):
  with tempfile.TemporaryDirectory() as temporary:
   root=pathlib.Path(temporary);data,bouts=self.fixture(root)
   row=dict(data['competitions'][0]['rows'][1],resultId='b2')
   data['competitions'].append(dict(source='event2',title='Second',details='2021',rows=[row]))
   (root/'data.js').write_text('window.PAINI_SHARED_DATA = '+json.dumps(data)+';');D.build(root)
   self.assertEqual(D.rows(root,'athlete_stats',sort='competitions-desc')['rows'][0][0],'b')
   self.assertEqual(D.rows(root,'athlete_stats',sort='wins-desc')['rows'][0][0],'a')
   self.assertEqual(D.rows(root,'athlete_stats',page=999)['page'],0)
   with self.assertRaises(ValueError):D.rows(root,'athlete_stats',sort='wins-desc;drop')
 def test_bad_foreign_key_cannot_replace_accepted_database(self):
  with tempfile.TemporaryDirectory() as temporary:
   root=pathlib.Path(temporary);_,bouts=self.fixture(root);D.build(root);before=(root/D.NAME).read_bytes();bouts['matches'][0]['winner']='missing';(root/'ottelut-data.js').write_text('window.PAINI_BOUTS_DATA = '+json.dumps(bouts)+';')
   with self.assertRaises(Exception):D.build(root)
   self.assertEqual((root/D.NAME).read_bytes(),before)
 def test_source_versions_keep_exact_evidence_and_reject_corruption(self):
  with tempfile.TemporaryDirectory() as temporary:
   root=pathlib.Path(temporary);self.fixture(root);archive=root/'tietovarasto';archive.mkdir();raw=b'original';digest=hashlib.sha256(raw).hexdigest();(archive/'source.gz').write_bytes(gzip.compress(raw));(archive/'lahdehistoria.jsonl').write_text(json.dumps({'id':'s','source':'https://example.test','sha256':digest,'blob':'source.gz'})+'\n');D.build(root)
   with D.connection(root) as db:self.assertEqual(gzip.decompress(db.execute('select content_gzip from source_blobs').fetchone()[0]),raw)
   (archive/'source.gz').write_bytes(gzip.compress(b'changed'));(root/'data.js').write_text((root/'data.js').read_text()+' ')
   with self.assertRaises(ValueError):D.build(root)
 def test_o04_unchanged_build_repairs_missing_status(self):
  with tempfile.TemporaryDirectory() as temporary:
   root=pathlib.Path(temporary);self.fixture(root);D.build(root);before=(root/D.NAME).read_bytes();(root/'tietokanta-tila.json').unlink();expected=D.build(root);self.assertEqual(json.loads((root/'tietokanta-tila.json').read_text()),expected);self.assertEqual((root/D.NAME).read_bytes(),before)
 def test_o05_source_archive_refuses_escape_and_symlink(self):
  for mode in ['parent','symlink','backslash']:
   with tempfile.TemporaryDirectory() as temporary:
    root=pathlib.Path(temporary);self.fixture(root);archive=root/'tietovarasto';archive.mkdir();raw=b'private fixture';secret=root/'secret.gz';secret.write_bytes(gzip.compress(raw));blob='../secret.gz'
    if mode=='symlink':
     (archive/'alias.gz').symlink_to(secret);blob='alias.gz'
    if mode=='backslash':
     blob='source'+chr(92)+'part.gz';(archive/blob).write_bytes(gzip.compress(raw))
    (archive/'lahdehistoria.jsonl').write_text(json.dumps({'id':'s','source':'https://example.test','sha256':hashlib.sha256(raw).hexdigest(),'blob':blob})+'\n')
    with self.assertRaisesRegex(ValueError,'tiedostoviite'):D.build(root)
    self.assertFalse((root/D.NAME).exists())
 def test_clean_calendar_rebuild_keeps_live_rows_and_review_without_network(self):
  from unittest.mock import patch
  import sys,importlib.util
  with tempfile.TemporaryDirectory() as temporary:
   root=pathlib.Path(temporary);self.fixture(root);D.build(root)
   spec=importlib.util.spec_from_file_location('preserve_fixture',pathlib.Path(__file__).with_name('competition-feed.py'));F=importlib.util.module_from_spec(spec);spec.loader.exec_module(F);service=F.Collector(root)
   with service.database() as db:
    db.execute('insert into live_competitions values (?,?,?,?,?,?,?)',('c'*24,'Future','2026-12-05','https://www.painiliitto.fi/events/future/',1,'2026-12-04T06:00:00Z','upcoming'))
    db.execute('insert into live_participants values (?,?,?,?,?,?,?,?)',('p','c'*24,'A','Club','U17','50','a','https://www.painiliitto.fi/events/future/'))
    db.execute('insert into live_review values (?,?,?,?,?,?)',('review','c'*24,'pending',None,'{}','2026-12-04T06:00:00Z'))
   F.export_shared(service)
   for file in root.glob('.private-*'):
    if file.is_file():file.unlink()
   calendar={'version':1,'events':[{'id':'future','title':'Future','start':'2026-12-05','end':'2026-12-05','location':'Lahti','category':'competition','status':'cancelled','sourceUrl':'https://www.painiliitto.fi/events/future/','links':[]}]};(root/'calendar-data.json').write_text(json.dumps(calendar))
   with patch('source_http.open_source',side_effect=AssertionError('unexpected network')) as network:
    D.build(root);self.assertEqual(network.call_count,0)
   with D.connection(root) as db:
    self.assertEqual(db.execute('select count(*) from live_participants').fetchone()[0],1);self.assertEqual(db.execute('select count(*) from live_review').fetchone()[0],1);self.assertEqual(db.execute('select status from calendar_events').fetchone()[0],'cancelled');self.assertEqual(db.execute('pragma integrity_check').fetchone()[0],'ok')
   live=D.read(root)['live'];self.assertEqual(live['live_participants']['rows'][0][2],'A');self.assertIn('mat',live['live_match_details']['columns']);self.assertEqual(live['live_match_details']['rows'],[])
if __name__=='__main__':unittest.main()
