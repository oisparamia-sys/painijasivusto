import datetime,gzip,importlib.util,json,pathlib,sqlite3,tempfile,time,unittest
from zoneinfo import ZoneInfo
HERE=pathlib.Path(__file__).parent
def load(name,file):
 s=importlib.util.spec_from_file_location(name,HERE/file);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
F=load('index_feed','competition-feed.py');SCAN=load('index_scan','run-scan.py')
PAST='https://turniereklassisch.ringerdb.de/FT/2026/FI/past/indexFIN.htm'
FUTURE='https://turniereklassisch.ringerdb.de/FT/2026/FI/future/indexFIN.htm'
class EmptyReader:
 day=staticmethod(lambda:datetime.date(2026,12,3))
 def catalog(self):return {'version':1,'competitions':[],'weekend':F.L.weekend(self.day()),'checkedAt':'2026-12-02T00:00:00Z','stale':False}
class Index(unittest.TestCase):
 def test_finished_export_identifies_approved_matches_without_approving_raw_source_observations(self):
  import copy
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);data,bouts=self.seed(root);service=F.Collector(root,EmptyReader());catalog=service.catalog();key=F.INDEX.ident(PAST);event=next(e for e in catalog['competitions']if e['id']==key);accepted=F.INDEX.accepted(service,event,key);raw=copy.deepcopy(accepted['matches'][0]);raw.update(id='unapproved-source-1212',number=1212,category='U14',weight='52',points='6:0')
   stored={**accepted,'matches':[raw],'matchesScope':'source','coreRevision':service._core_revision,'issues':['Source placements await approval']}
   with service.database()as db:
    db.execute('insert or replace into live_documents values (?,?)',(key,json.dumps(stored)))
    db.execute('insert into live_match_details values (?,?,?,?,?,?,?,?,?,?)',(raw['id'],key,'U14','52',None,None,None,None,'finished',json.dumps(raw)))
   F.export_public(service,catalog);public=json.loads((root/'kisat-public.json').read_text())['snapshots'][key]
   self.assertEqual(public['matchesScope'],'accepted');self.assertEqual([m['id']for m in public['matches']],['ottelu-1']);self.assertEqual(public['issues'],stored['issues']);self.assertEqual(service.stored(key)['matchesScope'],'accepted')
   with service.database()as db:
    self.assertEqual(json.loads(db.execute('select payload from live_match_details where id=?',(raw['id'],)).fetchone()[0]),raw)
    self.assertEqual(db.execute('select count(*) from matches').fetchone()[0],1)
   self.assertEqual(F.S.read(root)['data'],data);self.assertEqual(F.S.read(root)['bouts'],bouts)
 def seed(self,root):
  data={'version':1,'updatedAt':'2026-12-01T10:00:00Z','athleteRegistry':{'athletes':[{'id':'painija-000001','name':'Aino Iso-Korpi'},{'id':'painija-000002','name':'Matti Testi'}]},'competitions':[{'source':PAST,'title':'Marraskuun painit','details':'Lahti, 28.–29.11.2026','rows':[{'resultId':'tulos-1','athleteId':'painija-000001','name':'Aino Isokorpi2','club':'Seura','category':'U17','weight':'50','place':1},{'resultId':'tulos-2','athleteId':'painija-000002','name':'Matti Testi','club':'Seura','category':'U17','weight':'50','place':2}]}]}
  bouts={'checkedAt':'2026-12-01T09:00:00Z','competitions':[{'key':PAST,'checkedAt':'2026-12-01T09:00:00Z'}],'participants':[{'resultId':r['resultId'],'athleteId':r['athleteId'],'competition':PAST}for r in data['competitions'][0]['rows']],'matches':[{'id':'ottelu-1','competition':PAST,'red':'tulos-1','blue':'tulos-2','winner':'tulos-1','code':'PV','points':[4,2],'round':'Finaali','source':PAST}],'methodLabels':{'PV':'Pistevoitto'},'issues':[],'excluded':[]}
  events=[{'id':'painiliitto-1-0r','title':'Arvo Haavisto','start':'2026-12-05','end':'2026-12-05','location':'Ilmajoki','category':'international','description':'Kutsu','links':[{'label':'Tulospalvelu','href':FUTURE},{'label':'Ilmoittautuminen','href':'https://www.painiliitto.fi/ilmoittaudu/'}],'sourceUrl':'https://www.painiliitto.fi/events/haavisto/','status':'scheduled','verifiedAt':'2026-12-02T10:00:00Z'},{'id':'painiliitto-2-0r','title':'Tämän päivän kilpailu','start':'2026-12-03','end':'2026-12-03','location':'Helsinki','category':'competition','description':'','links':[],'sourceUrl':'https://www.painiliitto.fi/events/today/','status':'scheduled'}]
  for file,value,marker in [('data.js',data,'window.PAINI_SHARED_DATA = '),('ottelut-data.js',bouts,'window.PAINI_BOUTS_DATA = ')]: (root/file).write_text(marker+json.dumps(value)+';')
  (root/'calendar-data.json').write_text(json.dumps({'version':1,'coverage':{'complete':False,'lastCompleteAt':'2026-12-01T11:00:00Z'},'updatedAt':'2026-12-02T10:00:00Z','events':events}))
  F.S.build(root);return data,bouts
 def test_three_groups_do_not_guess_live_status_or_duplicate_a_linked_calendar_event(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);self.seed(root);calls=[]
   def fetch(url):
    calls.append(url)
    if url==F.L.CATALOG:return '<select id="tourS"><option class="plannedT" value="Arvo">Arvo (2026-12-05)</option></select>'
    return '<a class="exitButtRef" href="'+FUTURE+'">Lähde</a>'
   service=F.Collector(root,F.L.Reader(fetch,lambda:datetime.date(2026,12,3)));catalog=service.catalog();self.assertEqual(len(catalog['competitions']),3)
   future=next(e for e in catalog['competitions']if e['date']=='2026-12-05');self.assertTrue(future['liveId']);self.assertEqual(future['id'],F.INDEX.ident(FUTURE.replace('FIN','ENG')))
   current=next(e for e in catalog['competitions']if e['date']=='2026-12-03');self.assertEqual(current['group'],'upcoming');self.assertIn('ei vahvistettu',current['stateLabel']);service.catalog();self.assertEqual(len(calls),2)
 def test_accepted_profile_preserves_results_ids_points_and_source_check_time(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);data,bouts=self.seed(root);service=F.Collector(root,EmptyReader());event=next(e for e in service.catalog()['competitions']if e['group']=='finished');value=service.snapshot(event['id'])
   self.assertEqual(value['placements'][0]['resultId'],'tulos-1');self.assertEqual(value['participants'][0]['name'],'Aino Iso-Korpi');self.assertIsNone(value['registrationCount']);self.assertEqual(value['matches'][0]['points'],'4:2');self.assertEqual(value['matches'][0]['winner'],'red');self.assertIsNone(value['matches'][0]['number']);self.assertIsNone(value['matches'][0]['matLabel']);self.assertEqual(value['checkedAt'],'2026-12-01T09:00:00Z');self.assertEqual(F.S.read(root)['data'],data);self.assertEqual(F.S.read(root)['bouts'],bouts)
 def test_offline_catalog_and_invitation_profile_use_the_shared_database(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);self.seed(root)
   class Offline(EmptyReader):
    def catalog(self):raise OSError('offline')
   service=F.Collector(root,Offline());catalog=service.catalog();self.assertTrue(catalog['stale']);self.assertEqual(len(catalog['competitions']),3)
   event=next(e for e in catalog['competitions']if e['date']=='2026-12-05');value=service.snapshot(event['id']);self.assertEqual(value['competition']['links'][1]['label'],'Ilmoittautuminen');self.assertEqual(value['matches'],[]);self.assertEqual(value['checkedAt'],'2026-12-02T10:00:00Z')
 def test_export_is_the_same_database_and_keeps_accepted_core(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);data,bouts=self.seed(root);service=F.Collector(root,EmptyReader());service.catalog()
   with service.database()as db:db.execute("insert into live_refresh values ('test','participants','2026-12-03T10:00:00Z',3600,0)")
   F.export_shared(service)
   self.assertEqual(F.S.read(root)['data'],data);self.assertEqual(F.S.read(root)['bouts'],bouts)
   with service.database()as db:self.assertEqual(db.execute('select interval_seconds from live_refresh').fetchone()[0],3600);self.assertEqual(db.execute('pragma integrity_check').fetchone()[0],'ok')
   self.assertEqual(F.S.rows(root,'live_refresh')['count'],1)
   exported=F.export_public(service);self.assertEqual(exported['competitions'],3);public=json.loads((root/'kisat-public.json').read_text());self.assertNotIn(F.INDEX.ident(PAST),public['snapshots']);self.assertEqual(public['resultsRevision'],F.S.read(root)['metadata']['results_revision']);self.assertEqual(len(public['snapshots']),2)
 def test_live_mark_is_explicit_and_dates_handle_multi_day_events(self):
  self.assertEqual(F.INDEX.dates('Lahti, 28.–29.11.2026'),('2026-11-28','2026-11-29'));self.assertIsNone(F.INDEX.dates('31.2.2026'));self.assertEqual(F.INDEX.state({'date':'2026-12-03','sourceState':'live'},'2026-12-03')[0],'live')
  self.assertEqual(F.INDEX.dates('Lahti, 28.2.–1.3.2026'),('2026-02-28','2026-03-01'));self.assertEqual(F.INDEX.dates('Lahti, 31.12.–1.1.2027'),('2026-12-31','2027-01-01'))
  self.assertEqual(F.INDEX.state({'date':'2026-12-05','sourceState':'live','calendarStatus':'cancelled'},'2026-12-03'),('upcoming','Peruttu'))
 def test_legacy_source_id_is_migrated_without_duplicate_people_or_accepted_changes(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);data,bouts=self.seed(root)
   class Live(EmptyReader):
    def snapshot(self,key,event=None):return {'version':1,'competition':dict(event,id=key),'participants':[{'id':'source-person','name':'Aino Isokorpi2','club':'Seura','category':'U17','weight':'50'}],'matches':[],'placements':[],'registrationCount':1,'checkedAt':'2026-12-03T11:00:00Z','entriesCheckedAt':'2026-12-03T11:00:00Z','stale':False}
   service=F.Collector(root,Live());key=F.INDEX.ident(FUTURE)
   with service.database()as db:
    db.execute('insert into live_competitions values (?,?,?,?,?,?,?)',('old-brottlott','Arvo','2026-12-05',FUTURE,1,'2026-12-02','upcoming'));db.execute('insert into live_participants values (?,?,?,?,?,?,?,?)',('source-person','old-brottlott','Aino Isokorpi2','Seura','U17','50',None,FUTURE))
   value=service.snapshot(key);self.assertFalse(value['stale']);self.assertEqual(value['participants'][0]['athleteId'],'painija-000001')
   with service.database()as db:
    self.assertEqual(db.execute('select count(*) from live_participants').fetchone()[0],1);self.assertEqual(db.execute('select competition_id from live_participants').fetchone()[0],key);self.assertEqual(db.execute("select state from live_competitions where id='old-brottlott'").fetchone()[0],'alias:'+key)
   self.assertEqual(F.S.read(root)['data'],data);self.assertEqual(F.S.read(root)['bouts'],bouts)
 def test_provider_retry_after_is_kept_across_collectors(self):
  from unittest.mock import patch
  import urllib.error
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);self.seed(root);calls=[]
   def fetch(url):calls.append(url);raise urllib.error.HTTPError(url,429,'rate limit',{'Retry-After':'7200'},None)
   reader=F.L.Reader(fetch,lambda:datetime.date(2026,12,3));F.Collector(root,reader).catalog();self.assertEqual(len(calls),1)
   second=F.L.Reader(fetch,lambda:datetime.date(2026,12,3));F.Collector(root,second).catalog();self.assertEqual(len(calls),1);self.assertGreater(second.retry_until[F.L.CATALOG]-time.monotonic(),7100)
 def test_restart_keeps_registration_count_but_explicit_zero_is_not_missing(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);self.seed(root)
   class Live(EmptyReader):
    count=1
    def snapshot(self,key,event=None):return {'version':1,'competition':dict(event,id=key),'participants':[{'id':'p','name':'Aino Isokorpi','club':'Seura','category':'U17','weight':'50'}] if self.count else [],'matches':[],'registrationCount':self.count,'checkedAt':'2026-12-03T11:00:00Z','entriesCheckedAt':'2026-12-03T10:00:00Z' if self.count is not None else None,'stale':False}
   key=F.INDEX.ident(FUTURE);F.Collector(root,Live()).snapshot(key);reader=Live();reader.count=None
   saved=F.Collector(root,reader).snapshot(key);self.assertEqual(saved['registrationCount'],1);self.assertEqual(saved['entriesCheckedAt'],'2026-12-03T10:00:00Z');self.assertTrue(saved['entriesStale'])
   reader.count=0;empty=F.Collector(root,reader).snapshot(key);self.assertEqual(empty['registrationCount'],0);self.assertEqual(empty['participants'],[])
   self.assertEqual(F.L.parse_entries('<td class="StdTitel">Ilmoittautuneet (0 Meld.)</td>',FUTURE,'Test'),[])
 def test_hourly_combined_schedule_retains_full_scan_frequency_and_delays(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp)
   def due(last,now):
    (root/'haun-tila.json').write_text(json.dumps({'checkedAt':last}));return SCAN.full_scan_due(root,datetime.datetime.fromisoformat(now).astimezone(ZoneInfo('Europe/Helsinki')))
   self.assertFalse(due('2026-12-03T02:23:00Z','2026-12-03T10:23:00+02:00'))
   self.assertTrue(due('2026-12-02T02:23:00Z','2026-12-03T09:23:00+02:00'))
   self.assertFalse(due('2026-12-04T07:30:00Z','2026-12-04T10:22:00+02:00'))
   self.assertTrue(due('2026-12-04T04:30:00Z','2026-12-04T09:23:00+02:00'))
   self.assertTrue(due('2026-12-04T06:23:00Z','2026-12-04T11:23:00+02:00'))
 def test_cached_ui_reads_do_not_wait_for_a_source_network_lock(self):
  import threading
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);self.seed(root);service=F.Collector(root,EmptyReader());service.catalog();held=threading.Event();release=threading.Event()
   def network():
    with service.scan_guard():held.set();release.wait(3)
   thread=threading.Thread(target=network);thread.start();self.assertTrue(held.wait(1))
   try:
    start=time.monotonic();catalog=service.view();value=service.view(F.INDEX.ident(PAST));self.assertLess(time.monotonic()-start,1);self.assertEqual(len(catalog['competitions']),3);self.assertEqual(value['placements'][0]['resultId'],'tulos-1')
   finally:release.set();thread.join()
 def test_approval_export_rebinds_ambiguous_names_without_fetching_and_packages_the_same_refs(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);data,_=self.seed(root)
   class Live(EmptyReader):
    def snapshot(self,key,event=None):return {'version':1,'competition':dict(event,id=key),'participants':[{'id':'p','name':'Aino Isokorpi','club':'Seura','category':'U17','weight':'50'}],'matches':[],'registrationCount':1,'entriesCheckedAt':'2026-12-03T10:00:00Z','checkedAt':'2026-12-03T10:00:00Z','stale':False}
   key=F.INDEX.ident(FUTURE);self.assertEqual(F.Collector(root,Live()).snapshot(key)['participants'][0]['athleteId'],'painija-000001')
   data['athleteRegistry']['athletes'][1]['name']='Aino Isokorpi';data['competitions'][0]['rows'][1]['name']='Aino Isokorpi';(root/'data.js').write_text('window.PAINI_SHARED_DATA = '+json.dumps(data)+';');F.S.build(root)
   class NoSources(EmptyReader):
    def catalog(self):raise AssertionError('Hyväksyntävienti ei saa hakea lähteitä')
    def read(self,*args):raise AssertionError('Hyväksyntävienti ei saa hakea lähteitä')
   F.export_only(F.Collector(root,NoSources()));public=json.loads((root/'kisat-public.json').read_text());self.assertIsNone(public['snapshots'][key]['participants'][0]['athleteId']);self.assertEqual(public['snapshots'][key]['registrationCount'],1)
   with sqlite3.connect(F.S.cached_database(root,prefer_active=False))as db:self.assertIsNone(db.execute("select athlete_id from live_participants where id='p'").fetchone()[0]);self.assertEqual(json.loads(db.execute('select payload from live_documents where id=?',(key,)).fetchone()[0])['coreRevision'],public['coreRevision'])
 def test_unique_calendar_and_accepted_competition_merge_and_both_old_ids_resolve(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);data,_=self.seed(root);item=data['competitions'][0];item.update(title='Joulumaapainit',details='Rovaniemi, 21.11.2026');(root/'data.js').write_text('window.PAINI_SHARED_DATA = '+json.dumps(data)+';')
   calendar=json.loads((root/'calendar-data.json').read_text());event=calendar['events'][0];event.update(title='Joulumaapainit',start='2026-11-21',end='2026-11-21',location='Rovaniemi (LaLu)',links=[{'label':'Kilpailukutsu','href':'https://www.painiliitto.fi/kutsu.pdf'}]);(root/'calendar-data.json').write_text(json.dumps(calendar));F.S.build(root)
   service=F.Collector(root,EmptyReader());catalog=service.catalog();matches=[e for e in catalog['competitions']if e['title']=='Joulumaapainit'];self.assertEqual(len(matches),1);accepted=matches[0];self.assertTrue(accepted['hasResults']);self.assertEqual(accepted['calendarSource'],event['sourceUrl']);self.assertEqual(catalog['aliases'][F.INDEX.ident(event['sourceUrl'])],accepted['id']);self.assertEqual(service.snapshot(F.INDEX.ident(event['sourceUrl']))['placements'][0]['resultId'],'tulos-1');self.assertEqual(F.S.read(root)['data'],data)
   with service.database()as db:self.assertEqual(db.execute('select competition_id from calendar_events where id=?',(event['id'],)).fetchone()[0],PAST)
 def test_calendar_name_date_city_match_must_be_unique(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);data,_=self.seed(root);item=data['competitions'][0];item.update(title='Joulumaapainit',details='Rovaniemi, 21.11.2026');data['competitions'].append({**item,'source':'https://turniereklassisch.ringerdb.de/FT/2026/FI/other/indexFIN.htm','rows':[]});(root/'data.js').write_text('window.PAINI_SHARED_DATA = '+json.dumps(data)+';')
   calendar=json.loads((root/'calendar-data.json').read_text());calendar['events'][0].update(title='Joulumaapainit',start='2026-11-21',end='2026-11-21',location='Rovaniemi (LaLu)',links=[]);(root/'calendar-data.json').write_text(json.dumps(calendar));F.S.build(root);catalog=F.Collector(root,EmptyReader()).catalog();self.assertEqual(len([e for e in catalog['competitions']if e['title']=='Joulumaapainit']),3)
 def test_conflicting_explicit_links_never_fall_back_to_a_name_match(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);data,_=self.seed(root);calendar=json.loads((root/'calendar-data.json').read_text());event=calendar['events'][0];event['links']=[{'label':'A','href':PAST},{'label':'B','href':FUTURE}];(root/'calendar-data.json').write_text(json.dumps(calendar));F.S.build(root)
   accepted=F.INDEX.accepted_events(data['competitions']);self.assertIsNone(F.INDEX.matched_calendar_source(event,accepted))
   with F.S.connection(root)as db:self.assertIsNone(db.execute('select competition_id from calendar_events where id=?',(event['id'],)).fetchone()[0])
 def test_successful_old_catalog_and_snapshot_are_not_failures_but_real_stale_flags_survive(self):
  with tempfile.TemporaryDirectory()as tmp:
   root=pathlib.Path(tmp);self.seed(root);service=F.Collector(root,EmptyReader());catalog=service.catalog();event=next(e for e in catalog['competitions']if e['date']=='2026-12-05');value={'version':1,'competition':event,'coreRevision':service._core_revision,'checkedAt':'2026-12-02T10:00:00Z','stale':False,'matches':[],'clubs':[]}
   with service.database()as db:db.execute('insert or replace into live_documents values (?,?)',(event['id'],json.dumps(value)))
   self.assertFalse(service.view()['stale']);self.assertFalse(service.view(event['id'])['stale']);self.assertEqual(service.view(event['id'])['checkedAt'],value['checkedAt']);value['stale']=True
   with service.database()as db:db.execute('insert or replace into live_documents values (?,?)',(event['id'],json.dumps(value)))
   self.assertTrue(service.view(event['id'])['stale'])
if __name__=='__main__':unittest.main()
