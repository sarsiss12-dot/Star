#!/usr/bin/env python3
"""FED-HARITA-TICARET-UX.0: RELEASE-MANIFEST.json içinde yalnız runtime dosyalarının SHA-256'sını günceller.
build / pwa_cache / açıklama değişmez (yayın yok, ZIP yok)."""
import hashlib, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'RELEASE-MANIFEST.json'
m = json.loads(p.read_text(encoding='utf-8'))
files = m['files']
changed = []
for name in files:
    h = hashlib.sha256((root / name).read_bytes()).hexdigest()
    if files[name] != h:
        files[name] = h; changed.append(name)
text = p.read_text(encoding='utf-8')
out = json.dumps(m, ensure_ascii=False, indent=2) + '\n'
p.write_text(out, encoding='utf-8')
print('güncellenen:', ', '.join(changed) or 'yok')
