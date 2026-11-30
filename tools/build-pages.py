"""Build the Pages artifact from tracked application files, never the whole checkout."""
import argparse,importlib.util,json,pathlib,shutil,subprocess,re
spec=importlib.util.spec_from_file_location('public_boundary',pathlib.Path(__file__).with_name('local-http.py'))
B=importlib.util.module_from_spec(spec);spec.loader.exec_module(B)
def allowed(name):
 path=pathlib.PurePosixPath(name)
 if path.is_absolute() or '..' in path.parts:return False
 return B.LocalBoundary.public_file(None,path)
def build(root,output,files=None):
 root=pathlib.Path(root).resolve();output=pathlib.Path(output)
 if output.exists():raise ValueError('Julkaisuhakemisto on jo olemassa')
 if files is None:files=subprocess.check_output(['git','ls-files','-z'],cwd=root).decode().split('\0')
 # Preserve the existing administration downloads, but only exact backups
 # named by its current index. Stray historical files never enter Pages.
 index=root/'tietovarasto/index.json';backups=set()
 if index.exists():
  history=json.loads(index.read_text())
  if history.get('version')!=1 or not isinstance(history.get('versions'),list):raise ValueError('Varmuuskopiohakemisto ei kelpaa')
  for entry in history['versions']:
   sha=entry.get('sha256','');blob=entry.get('blob','')
   if not re.fullmatch('[a-f0-9]{64}',sha) or blob!='tietovarasto/versiot/'+sha+'.gz' or entry.get('file') not in {'data.js','ottelut-data.js'}:raise ValueError('Varmuuskopion julkinen viite ei kelpaa')
   backups.add(blob)
 selected=[name for name in files if name and allowed(name) and (not name.startswith('tietovarasto/versiot/') or name in backups)]
 required={'index.html','sw.js','pwa-assets.json'}
 required.update(entry['file'] for entry in json.loads((root/'pwa-assets.json').read_text())['files'])
 if not required.issubset(selected):raise ValueError('Julkaisupaketista puuttuu sovelluksen tarvitsema tiedosto')
 # Validate every input before creating any publication output.
 for name in selected:
  source=root/name
  if source.is_symlink() or not source.is_file() or source.resolve()!=root/name:raise ValueError('Julkaisutiedoston viite ei kelpaa: '+name)
 output.mkdir(parents=True)
 for name in selected:
  target=output/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(root/name,target)
 (output/'.nojekyll').write_text('')
 return selected
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',default='.');p.add_argument('--output',default='_site');a=p.parse_args();files=build(a.root,a.output);print('Julkaisupaketti:',len(files),'sovellustiedostoa')
