"""Local development preview. Loopback only; never deploys or writes production data."""
import argparse,http.server,pathlib,urllib.parse,webbrowser,json,importlib.util
spec=importlib.util.spec_from_file_location("paini_database",pathlib.Path(__file__).with_name("shared-database.py"));database=importlib.util.module_from_spec(spec);spec.loader.exec_module(database)
boundary_spec=importlib.util.spec_from_file_location('paini_local_http',pathlib.Path(__file__).with_name('local-http.py'));boundary=importlib.util.module_from_spec(boundary_spec);boundary_spec.loader.exec_module(boundary)
class Handler(boundary.LocalBoundary,http.server.SimpleHTTPRequestHandler):
 def list_directory(self,path):self.send_error(403,'Directory listing disabled')
 def do_GET(self):
  address=urllib.parse.urlsplit(self.path)
  if address.path=='/api/kisat':
   # This read-only preview uses the same validated static feed as GitHub Pages.
   self.send_error(404,'Use the public competition feed');return
  if address.path=='/api/database':
   try:
    query=urllib.parse.parse_qs(address.query);root=pathlib.Path(self.directory);table=query.get('table',[None])[0];value=database.rows(root,table,query.get('page',[0])[0],query.get('query',[''])[0],query.get('sort',['id-asc'])[0]) if table else database.stats(root);body=json.dumps(value,ensure_ascii=False).encode();self.send_response(200);self.send_header('Content-Type','application/json; charset=utf-8');self.end_headers();self.wfile.write(body)
   except (ValueError,OSError):self.send_error(400,'Tietokantapyyntö ei kelpaa')
   return
  super().do_GET()
 def end_headers(self):
  self.send_header('Cache-Control','no-store');self.send_header('X-Robots-Tag','noindex, nofollow');self.send_header('X-Content-Type-Options','nosniff');super().end_headers()
class PreviewHTTPServer(http.server.ThreadingHTTPServer):
 # Multiple isolated mobile contexts open independent asset connections.
 # The BaseServer default backlog of five can drop valid parallel requests.
 request_queue_size=128
 daemon_threads=True
def main():
 parser=argparse.ArgumentParser();parser.add_argument('--port',type=int,default=8875);parser.add_argument('--no-open',action='store_true');parser.add_argument('--open-page',choices=['index.html','tietokanta.html'],default='index.html');args=parser.parse_args()
 root=pathlib.Path(__file__).resolve().parents[1]
 from functools import partial
 with PreviewHTTPServer(('127.0.0.1',args.port),partial(Handler,directory=str(root))) as server:
  url=f'http://127.0.0.1:{server.server_port}/'+('tietokanta.html' if args.open_page=='tietokanta.html' else '');print('Yksityinen paikallinen kehitysversio: '+url,flush=True)
  if not args.no_open:webbrowser.open(url,new=1 if args.open_page=='tietokanta.html' else 0)
  try:server.serve_forever()
  except KeyboardInterrupt:pass
if __name__=='__main__':main()
