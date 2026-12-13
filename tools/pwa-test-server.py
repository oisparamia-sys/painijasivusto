"""Isolated browser regression origin; no production writes or network proxy."""
import argparse,functools,http.server,importlib.util,pathlib,socket,urllib.parse
p=argparse.ArgumentParser();p.add_argument('--root',required=True);p.add_argument('--port',type=int,default=0);a=p.parse_args();root=pathlib.Path(a.root).resolve()
s=importlib.util.spec_from_file_location('pwa_http',pathlib.Path(__file__).with_name('local-http.py'));m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
class Server(http.server.ThreadingHTTPServer):
 request_queue_size=128
 daemon_threads=True
class Handler(m.LocalBoundary,http.server.SimpleHTTPRequestHandler):
 protocol_version="HTTP/1.1"
 def do_GET(self):
  fault=root/'.pwa-test-disconnect'
  if fault.exists()and urllib.parse.urlsplit(self.path).path=='/'+fault.read_text().strip():
   body=(root/fault.read_text().strip()).read_bytes();self.send_response(200);self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body[:len(body)//2]);self.wfile.flush();self.connection.shutdown(socket.SHUT_RDWR);self.close_connection=True;return
  super().do_GET()
 def do_POST(self):
  # This server binds loopback and inherits Host/Origin checks. The exact
  # opt-in fixture is read-only and never forwards requests to production.
  fixture=root/'.pwa-notices-fixture.json'
  if urllib.parse.urlsplit(self.path).path!='/notice-fixture' or not fixture.is_file():self.send_error(404);return
  try:length=int(self.headers.get('Content-Length','0'))
  except ValueError:self.send_error(400);return
  if length<0 or length>100 or self.rfile.read(length)!=b'{}':self.send_error(400);return
  body=fixture.read_bytes()
  if len(body)>8*1024*1024:self.send_error(413);return
  self.send_response(200);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
 def log_message(self,*args):pass
 def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
with Server(('127.0.0.1',a.port),functools.partial(Handler,directory=str(root)))as server:
 print('http://127.0.0.1:'+str(server.server_port)+'/',flush=True);server.serve_forever()
