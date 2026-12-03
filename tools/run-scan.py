"""Run the same guarded import pipeline locally and in GitHub Actions."""
import argparse,subprocess,sys,os,tempfile,importlib.util,pathlib,json,datetime
from zoneinfo import ZoneInfo
from years import years_for

def _run(year='auto',review_only=False):
 years_for(year)
 node=os.environ.get('PAINI_NODE','node')
 def call(*args):subprocess.run(args,check=True)
 call(node,'tools/review-data.cjs','snapshot','.','before')
 call(node,'tools/review-data.cjs','apply')
 call(node,'tools/sync-identities.cjs')
 if not review_only:
  if year!='missing':
   call(sys.executable,'tools/collect.py',year)
   call(node,'tools/update-data.cjs')
  call(node,'tools/sync-identities.cjs')
  call(sys.executable,'tools/collect-bouts.py','--year',year)
  call(node,'tools/review-data.cjs','ingest')
 call(node,'tools/check-database.cjs')
 call(sys.executable,'tools/shared-database.py','build')
 call(sys.executable,'tools/competition-feed.py',*(['--export-only'] if review_only else []))
 call(node,'tools/export-bouts.cjs')
 call(node,'tools/review-data.cjs','snapshot','.','after')
def run(year='auto',review_only=False):
 with tempfile.TemporaryDirectory(prefix='paini-fetch-') as temporary:
  previous=os.environ.get('PAINI_RUN_CACHE');previous_archive=os.environ.get('PAINI_SOURCE_ARCHIVE');os.environ['PAINI_RUN_CACHE']=temporary
  os.environ.setdefault('PAINI_SOURCE_ARCHIVE',os.path.abspath('tietovarasto'))
  try:return _run(year,review_only)
  finally:
   if previous is None:os.environ.pop('PAINI_RUN_CACHE',None)
   else:os.environ['PAINI_RUN_CACHE']=previous
   if previous_archive is None:os.environ.pop('PAINI_SOURCE_ARCHIVE',None)
   else:os.environ['PAINI_SOURCE_ARCHIVE']=previous_archive
def full_scan_due(root='.',now=None):
 now=now or datetime.datetime.now(ZoneInfo('Europe/Helsinki'))
 try:last=datetime.datetime.fromisoformat(json.loads((pathlib.Path(root)/'haun-tila.json').read_text())['checkedAt'].replace('Z','+00:00')).astimezone(ZoneInfo('Europe/Helsinki'))
 except (OSError,ValueError,KeyError,TypeError):return True
 if now.weekday() in {4,5,6}:return (now.date(),now.hour//3)>(last.date(),last.hour//3)
 return now.hour>=4 and last.date()!=now.date()
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('year',nargs='?',default='auto');p.add_argument('--review-only',action='store_true');p.add_argument('--live-only',action='store_true');p.add_argument('--scheduled',action='store_true');a=p.parse_args();
 if a.live_only or a.scheduled and not a.review_only and not full_scan_due():
  spec=importlib.util.spec_from_file_location('competition_feed',pathlib.Path(__file__).with_name('competition-feed.py'));module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module);print(module.collect('.',export=True))
  subprocess.run([os.environ.get('PAINI_NODE','node'),'tools/export-bouts.cjs'],check=True)
 else:run(a.year,a.review_only)
