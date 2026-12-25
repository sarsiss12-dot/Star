"""RELEASE-MANIFEST.json içindeki 19 dosya özetini çalışma ağacından tazeler (kimlik / sürüm alanlarına dokunmaz)."""
import hashlib, json, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
path = root / 'RELEASE-MANIFEST.json'
raw = path.read_text(encoding='utf-8')
data = json.loads(raw)
for name, old in data['files'].items():
    new = hashlib.sha256((root / name).read_bytes()).hexdigest()
    if new != old:
        print('güncellendi', name)
        raw = raw.replace(old, new)
path.write_text(raw, encoding='utf-8')
