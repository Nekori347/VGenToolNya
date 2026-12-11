from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib
import json
import sys

root = Path(__file__).resolve().parent.parent
extension = root / 'Demo' / 'VGenToolNya-Chrome'
build = json.loads((extension / 'build-info.json').read_text(encoding='utf-8'))
name = sys.argv[1] if len(sys.argv) > 1 else f"VGenToolNya-{build['version']}.zip"
if Path(name).name != name or not name.endswith('.zip'):
    raise ValueError('Expected a ZIP filename inside Demo')
target = root / 'Demo' / name
files = sorted(p for p in extension.rglob('*') if p.is_file())
with ZipFile(target, 'w', ZIP_DEFLATED) as archive:
    for file in files:
        archive.write(file, 'chrome-mv3/' + file.relative_to(extension).as_posix())
with ZipFile(target) as archive:
    assert len(archive.namelist()) == len(files)
    assert archive.testzip() is None
    for file in files:
        assert archive.read('chrome-mv3/' + file.relative_to(extension).as_posix()) == file.read_bytes()
    manifest = json.loads(archive.read('chrome-mv3/manifest.json'))
    assert manifest['manifest_version'] == 3
    assert manifest['version'] == build['manifestVersion']
    assert manifest['version_name'] == build['version']
    assert json.loads(archive.read('chrome-mv3/build-info.json')) == build
digest = hashlib.sha256(target.read_bytes()).hexdigest()
(root / 'Demo' / 'SHA256.txt').write_text(digest + '  ' + target.name + '\n', encoding='utf-8')
print(json.dumps({'archive': str(target), 'verifiedFiles': len(files), 'SHA256': digest}))
