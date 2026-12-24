from pathlib import Path
import zipfile,sys
base=Path(__file__).resolve().parents[1]
dest=base.parent/(sys.argv[1]+'.zip')
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=4) as f:
 for path in [base/'MusicCity.uproject',base/'Editing.md']+[p for d in ['Tools','Config','Content','SourceArt'] for p in (base/d).rglob('*')]:
  if not path.is_file() or path.suffix in ('.dat','.pyc','.latents') or 'Sound' in path.parts:continue
  f.write(path,'MusicCity/'+path.relative_to(base).as_posix())
with zipfile.ZipFile(dest) as f:
 assert f.testzip() is None
 for name in ['MusicCity.uproject','Content/Visit2025.umap','Content/Visit1990.umap','Content/Python/init_unreal.py']:assert 'MusicCity/'+name in f.namelist()
 print(dest,len(f.namelist()),dest.stat().st_size)
