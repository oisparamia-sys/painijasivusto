import datetime,gzip,hashlib,importlib.util,json,os,pathlib,tempfile,unittest
from unittest.mock import patch
HERE=pathlib.Path(__file__).parent
class EvidenceRecovery(unittest.TestCase):
 def module(self):
  spec=importlib.util.spec_from_file_location('archive_fixture',HERE/'source_archive.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
 def test_recovery_keeps_exact_bytes_hash_and_original_observation_time(self):
  with tempfile.TemporaryDirectory()as tmp,patch.dict(os.environ,{'PAINI_SOURCE_ARCHIVE':tmp}):
   m=self.module();url='https://turniereklassisch.ringerdb.de/VT/2026/FI/test/indexFIN.htm';raw=b'<html>original source</html>';observed='2026-01-01T06:00:00Z';m.archive_response(url,raw,fetched_at=observed);m.archive_response(url,raw)
   rows=[json.loads(line)for line in (pathlib.Path(tmp)/'lahdehistoria.jsonl').read_text().splitlines()];self.assertEqual(len(rows),1);self.assertEqual(rows[0]['fetchedAt'],observed);self.assertEqual(rows[0]['sha256'],hashlib.sha256(raw).hexdigest());self.assertEqual(gzip.decompress((pathlib.Path(tmp)/rows[0]['blob']).read_bytes()),raw)
 def test_bad_naive_or_future_observation_time_does_not_create_evidence(self):
  for stamp in ['invalid','2026-01-01T06:00:00',None,123]:
   with self.subTest(stamp=stamp),tempfile.TemporaryDirectory()as tmp,patch.dict(os.environ,{'PAINI_SOURCE_ARCHIVE':tmp}):
    m=self.module()
    if stamp is None:stamp=(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(days=1)).isoformat()
    with self.assertRaises(ValueError):m.archive_response('https://turniereklassisch.ringerdb.de/test.htm',b'test',fetched_at=stamp)
    self.assertFalse((pathlib.Path(tmp)/'lahdehistoria.jsonl').exists())
if __name__=='__main__':unittest.main()
