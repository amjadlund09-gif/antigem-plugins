#!/usr/bin/env python3
import pathlib

root = pathlib.Path(__file__).resolve().parent
files = sorted((root / 'src').glob('*.js'))
out = root / 'worker.js'
parts = []
for f in files:
    parts.append('/* ===== %s ===== */\n' % f.name)
    parts.append(f.read_text())
out.write_text('\n'.join(parts))
print('wrote', out, out.stat().st_size, 'bytes from', len(files), 'files')
