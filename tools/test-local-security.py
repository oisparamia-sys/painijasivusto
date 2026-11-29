"""No external network: loopback server boundary, redirects and cache cleanup."""
import contextlib,gzip,hashlib,http.client,http.server,importlib.util,io,json,pathlib,sqlite3,tempfile,threading,unittest,urllib.error,urllib.parse,urllib.request,urllib.response,email.message
from unittest.mock import patch
import ligadb,source_http
HERE=pathlib.Path(__file__).parent

def module(name,file):
 spec=importlib.util.spec_from_file_location(name,HERE/file);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
D=module('security_database','shared-database.py');V=module('security_preview','dev-server.py')
class LocalSecurity(unittest.TestCase):
 def test_both_servers_reject_hidden_external_links_host_and_foreign_origin(self):
  with tempfile.TemporaryDirectory() as temp:
   root=pathlib.Path(temp)/'site';root.mkdir();(root/'index.html').write_text('public');(root/'yllapito.html').write_text('admin');(root/'.git').mkdir();(root/'.git/config').write_text('private');(root/'secret.json').write_text('private');outside=pathlib.Path(temp)/'outside.txt';outside.write_text('external');(root/'data.js').symlink_to(outside);(root/'script.js').symlink_to(root/'.git/config');(root/'theme.js').symlink_to(root/'secret.json');(root/'assets').mkdir();(root/'assets/escape.svg').symlink_to(outside)
   for handler in [ligadb.Handler,V.Handler]:
    def factory(*args,**kwargs):
     if handler is ligadb.Handler:return handler(*args,**kwargs)
     return handler(*args,directory=str(root),**kwargs)
    with patch.object(ligadb,'ROOT',root):
     server=http.server.ThreadingHTTPServer(('127.0.0.1',0),factory);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
     try:
      def request(path,method='GET',headers=None):
       conn=http.client.HTTPConnection('127.0.0.1',server.server_port);conn.request(method,path,headers=headers or {});r=conn.getresponse();result=(r.status,dict(r.getheaders()),r.read());conn.close();return result
      self.assertEqual(request('/')[0],200)
      self.assertEqual(request('/yllapito.html')[1]['X-Frame-Options'],'DENY')
      self.assertEqual(request('/%79llapito.html')[1]['X-Frame-Options'],'DENY')
      self.assertEqual(request('/index.html')[1]['X-Frame-Options'],'SAMEORIGIN')
      for path in ['/.git/config','/%2e%67it/config','/assets/../.git/config','/data.js','/script.js','/theme.js','/assets/escape.svg','/secret.json','/tools/ligadb.py','/assets/','/tietovarasto/versiot/old.gz']:
       for method in ['GET','HEAD']:self.assertEqual(request(path,method)[0],403,(handler.__name__,path,method))
      self.assertEqual(request('/',headers={'Host':'attacker.example'})[0],403)
      self.assertEqual(request('/api/database',headers={'Host':'attacker.example'})[0],403)
      self.assertEqual(request('/',headers={'Origin':'https://attacker.example'})[0],403)
      self.assertEqual(request('/',headers={'Origin':'http://localhost:bad'})[0],403)
      self.assertEqual(request('/',headers={'Host':'localhost:'+str(server.server_port)})[0],200)
     finally:server.shutdown();server.server_close();thread.join()
 def test_redirect_is_validated_before_the_next_request(self):
  start='https://turniereklassisch.ringerdb.de/start';hosts={'turniereklassisch.ringerdb.de','www.ringerdb.de'}
  for destination in ['http://turniereklassisch.ringerdb.de/plain','https://attacker.example/private','https://127.0.0.1/a','https://user:password@www.ringerdb.de/a','https://www.ringerdb.de:8443/a']:
   calls=[]
   class Transport(urllib.request.HTTPSHandler):
    def https_open(self,req):
     calls.append(req.full_url);headers=email.message.Message();headers['Location']=destination
     r=urllib.response.addinfourl(io.BytesIO(b''),headers,req.full_url,302);r.msg='Found';return r
   opener=urllib.request.build_opener(Transport(),source_http.SourceRedirect(hosts))
   with self.assertRaises(ValueError):opener.open(start)
   self.assertEqual(calls,[start])
  redirect=source_http.SourceRedirect(hosts)
  self.assertEqual(redirect.redirect_request(urllib.request.Request(start),None,302,'Found',{},'https://www.ringerdb.de/ok').full_url,'https://www.ringerdb.de/ok')
  self.assertEqual(redirect.max_redirections,5)
 def test_database_cache_keeps_two_versions_and_live_readers(self):
  with tempfile.TemporaryDirectory() as temporary:
   root=pathlib.Path(temporary)/'project';root.mkdir();cache=pathlib.Path(temporary)/'cache';cache.mkdir();source=root/D.NAME
   with patch.object(D.tempfile,'gettempdir',return_value=str(cache)):
    paths=[];old=None
    try:
     for n in range(4):
      raw=root/'test.sqlite';db=sqlite3.connect(raw);db.execute('create table if not exists test(value)');db.execute('delete from test');db.execute('insert into test values (?)',(n,));db.commit();db.close();source.write_bytes(gzip.compress(raw.read_bytes()))
      paths.append(D.cached_database(root))
      if n==0:old=sqlite3.connect(paths[0].as_uri()+'?mode=ro',uri=True)
     files=list(paths[-1].parent.glob('*.sqlite'));self.assertEqual(len(files),2);self.assertIn(paths[-1],files);self.assertNotIn(paths[0],files)
     self.assertEqual(old.execute('select value from test').fetchone()[0],0)
     with D.connection(root) as current:self.assertEqual(current.execute('select value from test').fetchone()[0],3)
    finally:
     if old:old.close()
    outside=pathlib.Path(temporary)/'outside.gz';outside.write_bytes(gzip.compress(b'private'))
    source.unlink();source.symlink_to(outside)
    with patch.object(D.gzip,'open',side_effect=AssertionError('Outside database must not be opened')):
     with self.assertRaises(ValueError):D.cached_database(root)
if __name__=='__main__':unittest.main()
