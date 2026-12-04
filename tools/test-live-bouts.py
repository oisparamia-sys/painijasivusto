"""Deterministic source parsing; no external network."""
import contextlib,datetime,functools,http.client,http.server,importlib.util,pathlib,tempfile,threading,unittest
from unittest.mock import patch
HERE=pathlib.Path(__file__).parent

def load(name,file):
 s=importlib.util.spec_from_file_location(name,HERE/file);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
L=load('test_live','live-bouts.py');F=HERE/'fixtures/live-bouts'
class Live(unittest.TestCase):
 def test_weekend_in_helsinki_including_sunday_and_new_year(self):
  for day,friday,sunday in [('2026-12-01','2026-12-04','2026-12-06'),('2026-12-06','2026-12-04','2026-12-06'),('2027-01-01','2027-01-01','2027-01-03'),('2027-12-31','2027-12-31','2028-01-02')]:self.assertEqual(L.weekend(datetime.date.fromisoformat(day)),{'from':friday,'to':sunday})
 def test_catalog_only_weekend_not_thursday_or_old_results(self):
  items=L.parse_catalog((F/'catalog.html').read_text(),L.weekend(datetime.date(2026,12,1)));self.assertEqual(len(items),1);self.assertEqual(items[0]['title'],'Arvo Haavisto Tournament');self.assertEqual(items[0]['date'],'2026-12-05')
 def test_actual_completed_list_keeps_number_color_club_and_utf8_names(self):
  page=(F/'completed-list.html').read_bytes().decode('cp1252');rows,issues=L.parse_list(page,'https://turniereklassisch.ringerdb.de/DM/2026/FI/261128_Rauma/FIN418701696KF0013.htm','LISTA 13');self.assertEqual(issues,[]);self.assertEqual([x['number']for x in rows],[202,203,204,205]);r=rows[-1];self.assertEqual(r['red']['name'],'Joona Vuoti');self.assertEqual(r['red']['color'],'red');self.assertEqual(r['blue']['name'],'Sebastian Åbrant');self.assertEqual(r['blue']['club'],'Vaasan Voima-Veikot');self.assertEqual(r['state'],'finished');self.assertEqual(r['weight'],'86')
 def test_no_result_remains_upcoming_and_same_name_does_not_merge_people(self):
  page=(F/'completed-list.html').read_bytes().decode('cp1252');page=page.replace('PV 3:1','').replace('YPV 4:0','').replace('YPV 1:4','').replace('Sebastian Åbrant','Joona Vuoti');rows,_=L.parse_list(page,'https://test/FIN1KF1.htm','LISTA 1');self.assertTrue(all(x['state']=='unrecognized'for x in rows));self.assertTrue(all(x['winner'] is None for x in rows));self.assertNotEqual(rows[-1]['red']['sourceId'],rows[-1]['blue']['sourceId'])
 def test_unsafe_source_or_invalid_row_is_not_invented(self):
  for url in ['https://127.0.0.1/indexFIN.htm','http://turniereklassisch.ringerdb.de/FT/2026/FI/x/indexFIN.htm','https://turniereklassisch.ringerdb.de:8443/FT/2026/FI/x/indexFIN.htm']:
   with self.assertRaises(ValueError):L.source_url('<a class="exitButtRef" href="'+url+'">x</a>')
  with self.assertRaises(ValueError):L.parse_catalog('<html>error</html>',L.weekend())
 def test_shared_source_cache_and_failure_keep_a_checked_snapshot(self):
  calls=[];broken=False
  catalog=(F/'catalog.html').read_text();upcoming=(F/'upcoming.html').read_text();source=L.source_url(upcoming)
  def fetch(url):
   calls.append(url)
   if broken:raise OSError('offline')
   if url==L.CATALOG:return catalog
   if url==source:return '<td class="StdTitel">Arvo Haavisto</td><p>Ottelulistoja ei ole julkaistu</p>'
   return upcoming
  r=L.Reader(fetch,lambda:datetime.date(2026,12,1));key=r.catalog()['competitions'][0]['id'];a=r.snapshot(key);b=r.snapshot(key);self.assertEqual(a,b);self.assertEqual(a['matches'],[]);self.assertEqual(calls.count(source),1)
  broken=True
  with patch.object(L.time,'monotonic',return_value=10**14):
   stale=r.snapshot(key);self.assertTrue(stale['stale']);self.assertEqual(stale['matches'],a['matches']);self.assertEqual(stale['checkedAt'],a['checkedAt'])
  with self.assertRaises(ValueError):r.snapshot('0'*24)
 def test_failed_requests_are_shared_for_thirty_seconds_with_and_without_saved_data(self):
  now=[0];calls=[];broken=[False]
  def fetch(url):
   calls.append(url)
   if broken[0]:raise OSError('offline')
   return 'accepted'
  r=L.Reader(fetch)
  with patch.object(L.time,'monotonic',side_effect=lambda:now[0]):
   accepted=r.read('saved',30);broken[0]=True;now[0]=31
   for _ in range(5):
    value=r.read('saved',30);self.assertEqual(value[0:2],accepted[0:2]);self.assertTrue(value[2])
   self.assertEqual(calls.count('saved'),2)
   for _ in range(5):
    with self.assertRaises(OSError):r.read('missing',30)
   self.assertEqual(calls.count('missing'),1)
   now[0]=62
   self.assertTrue(r.read('saved',30)[2]);self.assertEqual(calls.count('saved'),3)
 def test_http_success_with_a_semantic_error_retains_the_accepted_competition(self):
  source='https://turniereklassisch.ringerdb.de/FT/2026/FI/test/indexENG.htm';list_url=source.replace('indexENG.htm','FIN1KF1.htm');broken=[False]
  def fetch(url):
   if url==L.CATALOG:return (F/'catalog.html').read_text()
   if url==source:return '<html>Service temporarily unavailable</html>' if broken[0] else '<td class="StdTitel">Competition</td><a href="FIN1KF1.htm">LISTA 1</a>'
   if url==list_url:return (F/'completed-list.html').read_bytes().decode('cp1252')
   return '<a class="exitButtRef" href="'+source+'">Original</a>'
  r=L.Reader(fetch,lambda:datetime.date(2026,12,1));key=r.catalog()['competitions'][0]['id'];a=r.snapshot(key);self.assertEqual(len(a['matches']),4);broken[0]=True
  with patch.object(L.time,'monotonic',return_value=10**14):
   b=r.snapshot(key);self.assertTrue(b['stale']);self.assertEqual(a['matches'],b['matches']);self.assertEqual(a['checkedAt'],b['checkedAt'])
 def test_unknown_results_never_become_missing_or_invent_a_winner(self):
  page=(F/'completed-list.html').read_bytes().decode('cp1252').replace('PV 3:1','UNMAPPED 3:1')
  rows,issues=L.parse_list(page,'https://test/FIN1KF1.htm','LISTA 1');self.assertEqual(rows[-1]['state'],'unrecognized');self.assertIsNone(rows[-1]['winner']);self.assertTrue(rows[-1]['points']);self.assertTrue(issues)
  known,_=L.parse_list((F/'completed-list.html').read_bytes().decode('cp1252'),'https://test/FIN1KF1.htm','LISTA 1');self.assertEqual(known[-1]['winner'],'red');self.assertEqual(known[-1]['method'],'Pistevoitto')
 def test_registration_pages_are_not_refetched_before_one_hour(self):
  now=[0];calls=[];source='https://turniereklassisch.ringerdb.de/FT/2026/FI/test/indexENG.htm';entry=source.replace('indexENG.htm','ENG1mld60.htm')
  def fetch(url):
   calls.append(url)
   if url==L.CATALOG:return (F/'catalog.html').read_text()
   if url==source:return '<td class="StdTitel">Competition</td><a href="ENG1mld60.htm">60</a>'
   if url==entry:return '<table><tr><td class="StdTitel">60 kg</td><td>Senior</td><td>(1 Meld.)</td></tr><tr><td></td><td>Aino</td><td>Seura</td></tr></table>'
   return '<a class="exitButtRef" href="'+source+'">Original</a>'
  r=L.Reader(fetch,lambda:datetime.date(2026,12,1))
  with patch.object(L.time,'monotonic',side_effect=lambda:now[0]):
   key=r.catalog()['competitions'][0]['id'];self.assertEqual(r.snapshot(key)['registrationCount'],1);now[0]=61;r.snapshot(key);self.assertEqual(calls.count(entry),1);now[0]=3601;r.snapshot(key);self.assertEqual(calls.count(entry),2)
if __name__=='__main__':unittest.main()
