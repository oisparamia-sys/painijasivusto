import importlib.util,pathlib,unittest
from unittest.mock import patch
spec=importlib.util.spec_from_file_location('scan',pathlib.Path(__file__).with_name('run-scan.py'));s=importlib.util.module_from_spec(spec);spec.loader.exec_module(s)
class EmptySeason(unittest.TestCase):
 page='<table id="ctl00_dgrTurnieruebersicht_ctl00"><tbody><tr class="rgNoRecords"><td colspan="7"><div>Keine Sätze zum Anzeigen</div></td></tr></tbody></table>'
 def collect(self,page):
  import datetime,json,runpy,tempfile,sys
  now=datetime.datetime(2027,1,1)
  with tempfile.TemporaryDirectory() as tmp, patch('years.today',return_value=now), patch('ligadb.today',return_value=now), patch('ligadb.get',return_value=page), patch.object(sys,'argv',['collect.py','auto']):
   path=pathlib.Path(tmp)/'collected.json'
   with patch('builtins.open',return_value=path.open('w')) as output:
    try:runpy.run_path(str(pathlib.Path(__file__).with_name('collect.py')))
    finally:output.return_value.close()
   return json.loads(path.read_text())
 def test_new_season(self):
  self.assertEqual(self.collect(self.page),{'items':[],'errors':[]})
 def test_unrecognized_page_fails(self):
  with self.assertRaises(RuntimeError):self.collect(self.page.replace('rgNoRecords','unknown'))
 def test_history_stays_strict(self):
  import ligadb
  with patch('ligadb.get',return_value=self.page):
   with self.assertRaises(ValueError):ligadb.catalog(2020,allow_empty=True)

class SharedPipeline(unittest.TestCase):
 def commands(self,year='2020',review=False):
  with patch.object(s.subprocess,'run') as run:s.run(year,review);return [c.args[0] for c in run.call_args_list]
 def test_review_does_not_fetch(self):
  commands=self.commands(review=True);self.assertFalse(any('tools/collect.py' in c or 'tools/collect-bouts.py' in c for c in commands));self.assertTrue(any('tools/check-database.cjs' in c for c in commands))
  self.assertTrue(any('tools/competition-feed.py' in c and '--export-only' in c for c in commands))
 def test_missing_only_fetches_bouts(self):
  commands=self.commands('missing');self.assertFalse(any('tools/collect.py' in c for c in commands));self.assertTrue(any('tools/collect-bouts.py' in c for c in commands))
 def test_placements_precede_bouts_and_failure_stops_export(self):
  commands=self.commands();a=next(i for i,c in enumerate(commands) if 'tools/update-data.cjs' in c);b=next(i for i,c in enumerate(commands) if 'tools/collect-bouts.py' in c);self.assertLess(a,b)
  with patch.object(s.subprocess,'run',side_effect=RuntimeError('failed')) as run:
   with self.assertRaises(RuntimeError):s.run('2020')
   self.assertEqual(run.call_count,1)
if __name__=='__main__':unittest.main()
