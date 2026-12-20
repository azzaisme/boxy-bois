"""Run after export.py. Bundle the game, its static export and current QA."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root=Path(__file__).resolve().parents[1]
runtime=sorted((root/'dist').glob('*'))
files=runtime+[root/item.name for item in runtime]
files+=[root/name for name in ('README.md','REVIEW.md','tests.mjs','serve.py','opengame.json','.opengameignore','.github/workflows/itch.yml','.gitignore')]
for ext in ('*.py','*.mjs','*.csv'):
    files+=sorted((root/'qa').glob(ext))
for item in runtime:
    assert item.read_bytes()==(root/item.name).read_bytes()
archive=root/'boxy-bois.zip'
with ZipFile(archive,'w',ZIP_DEFLATED) as z:
    for item in files:
        z.write(item,item.relative_to(root))
with ZipFile(archive) as z:
    assert z.testzip() is None
    for name in z.namelist():
        assert z.read(name)==(root/name).read_bytes()
print(len(files),'files verified')
