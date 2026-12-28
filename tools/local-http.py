"""Shared loopback HTTP boundary; never expose a project as an arbitrary filesystem."""
import pathlib,urllib.parse,re
ROOT_FILES={
 '404.html','toimintakunto.html',
 'index.html','automaattihaku.html','yllapito.html','painijat.html','kilpailut.html',
 'tietokanta.html','lahde.html','tietosuoja.html','ulkoasuvertailu.html',
 'data.js','ottelut-data.js','tietokanta.sqlite.gz',
 'manifest.webmanifest','sw.js','offline.html','sitemap.xml','robots.txt',
}
# Public app resources and exact data families; source tools/backups/configs are excluded.
ROOT_RESOURCES={
 'profile-hub.js','profile-hub.css',
 'stats-consent.css',
 'champions.js','champions.css',
 'database-live.json',
 'notices.js','notices.css','notices-admin.js','anonymous-stats.js','analytics-config.json','operations.js','personal-tools.js','site-extras.js','tiedotteet.json','tulosmuutokset.json','toimintakunto.json',
 'kisat.js','kisat-data.js','kisat-public.json','kisat.css',
 'admin-metrics.js','admin-metrics.css',
 'admin-data-bootstrap.js',
 'admin-export.js',
 'aineisto-manifest.json',
 'alternatives.css',
 'appearance.js',
 'arena.css',
 'athlete-registry.js',
 'automaattihaku.js',
 'bout-report-admin.js',
 'calendar-admin.js',
 'calendar-core.js',
 'calendar-data.json',
 'calendar-manifest.json',
 'calendar-report.json',
 'calendar.css',
 'calendar.js',
 'competition-admin.js',
 'coverage-admin.js',
 'coverage-chart.js',
 'data-access.js',
 'data.js',
 'database-file.js',
 'database-issues.json',
 'database-links.js',
 'database-public-index.json',
 'database-viewer.js',
 'database-window.js',
 'database.css',
 'design.css',
 'design.js',
 'early-navigation.js',
 'etusivu-aineisto.json',
 'features.css',
 'fresh-data.js',
 'haun-tila.js',
 'haun-tila.json',
 'home-preview.js',
 'home-settings.js',
 'hyvaksyntapaatokset.json',
 'i18n.js',
 'kattavuus.json',
 'kattavuushistoria.json',
 'mobile-ui.js',
 'mobile.css',
 'muutosjono.js',
 'muutosjono.json',
 'notifications.js',
 'ottelut-data.js',
 'ottelut-manifest.json',
 'ottelut-public.json',
 'ottelut-raportti.json',
 'ottelut-raportti.md',
 'ottelut.js',
 'painijat-loader.js',
 'painijat.js',
 'palaute.css',
 'palaute.js',
 'responsive.css',
 'responsive-tables.js',
 'pwa-assets.json',
 'pwa.css',
 'pwa.js',
 'script.js',
 'search-assist.js',
 'security.js',
 'site-features.js',
 'site-metrics.js',
 'site-utils.js',
 'source-viewer.js',
 'storage-settings.js',
 'style.css',
 'sw.js',
 'theme.js',
 'tietokanta-tila.json',
 'translations.js',
 'yllapito-loader.js',
 'yllapito.js',
}
DIRECTORIES={'assets':{'.jpg','.jpeg','.png','.webp','.svg','.woff2'},'tulokset':{'.json'},'database-public':{'.json'},'lahteet-public':{'.json','.txt','.gz'},'poytakirjat-public':{'.json','.pdf'}}
class LocalBoundary:
 def local_host(self):
  hosts=self.headers.get_all('Host',[])
  if len(hosts)!=1:return False
  return bool(re.fullmatch(r'(?:127\.0\.0\.1|localhost)(?::'+str(self.server.server_port)+r')?',hosts[0],re.I))
 def public_file(self,relative):
  parts=relative.parts
  if not parts or any(p.startswith('.') for p in parts):return False
  if len(parts)==1:return str(relative) in ROOT_FILES or str(relative) in ROOT_RESOURCES
  return parts[0] in DIRECTORIES and relative.suffix.lower() in DIRECTORIES[parts[0]] or bool(re.fullmatch(r'tietovarasto/(?:lahteet|versiot)/[a-f0-9]{64}\.gz|tietovarasto/(?:lahdehistoria\.jsonl|index\.json)',str(relative)))
 def allowed_path(self):
  root=pathlib.Path(self.directory).resolve()
  try:
   path=urllib.parse.unquote(urllib.parse.urlsplit(self.path).path,errors='strict')
   if '\\' in path or '\x00' in path:return False
   parts=pathlib.PurePosixPath(path).parts[1:]
   relative=pathlib.PurePosixPath(*parts) if parts else pathlib.PurePosixPath('index.html')
   if not self.public_file(relative):return False
   target=(root/str(relative)).resolve()
   if not target.is_file() or root not in target.parents:return False
   # An allowed alias must not expose an unlisted or hidden file inside root.
   return self.public_file(pathlib.PurePosixPath(target.relative_to(root).as_posix()))
  except (ValueError,OSError,UnicodeError,RuntimeError):return False
 def parse_request(self):
  if not super().parse_request():return False
  if not self.local_host():self.send_error(403,'Only a local Host is allowed');return False
  if self.headers.get('Sec-Fetch-Site')=='cross-site':self.send_error(403,'Cross-site requests are not allowed');return False
  if self.headers.get('Origin'):
   try:
    origin=urllib.parse.urlsplit(self.headers['Origin'])
    valid=origin.scheme=='http' and origin.hostname in {'localhost','127.0.0.1'} and origin.port==self.server.server_port and not origin.username and not origin.password and not origin.query and not origin.fragment and origin.path in {'','/'}
   except ValueError:valid=False
   if not valid:self.send_error(403,'Cross-origin requests are not allowed');return False
  return True
 def list_directory(self,path):self.send_error(403,'Directory listing disabled')
 def do_HEAD(self):
  if not self.allowed_path():self.send_error(403,'File is not available');return
  super().do_HEAD()
 def do_GET(self):
  if not self.allowed_path():self.send_error(403,'File is not available');return
  super().do_GET()
 def end_headers(self):
  self.send_header('X-Content-Type-Options','nosniff')
  self.send_header('Cross-Origin-Resource-Policy','same-origin')
  admin=urllib.parse.unquote(urllib.parse.urlsplit(self.path).path).rsplit('/',1)[-1] in {'toimintakunto.html','yllapito.html','painijat.html','automaattihaku.html','kilpailut.html','tietokanta.html','lahde.html'}
  self.send_header('X-Frame-Options','DENY' if admin else 'SAMEORIGIN')
  self.send_header('Referrer-Policy','strict-origin-when-cross-origin')
  # Full app CSP is supplied by the HTML. Framing cannot be controlled with a meta tag.
  self.send_header('Content-Security-Policy',"frame-ancestors 'none'" if admin else "frame-ancestors 'self'")
  super().end_headers()
