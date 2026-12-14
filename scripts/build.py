"""Create an offline/Pages build from an explicit list of project files."""
from pathlib import Path
import base64
root = Path(__file__).resolve().parents[1]
src = root / 'src'
assets = root / 'assets'
dest = root / 'docs'
dest.mkdir(exist_ok=True)
def encode(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')

parts = [(src/'index.html').read_text(encoding='utf-8')]
bank=assets/'hull-impacts.pcm'
assert bank.stat().st_size == 1433600, 'Unexpected PCM length'
parts.append(f'<script type="application/octet-stream" id="hullImpacts">{encode(bank)}</script>')
for name, filename, looping in [('cabinAudio','containment',''), ('bridgeAudio','evacuation',''),('scoreAudio','orbit',' loop')]:
    data = encode(assets/(filename+'.m4a'))
    parts.append(f'<audio id="{name}" preload="auto"{looping} src="data:audio/mp4;base64,{data}"></audio>')
vendor = root / 'vendor'
parts.extend(['<script>/*',(root/'LICENSE').read_text(),(vendor/'LICENSE.txt').read_text(),'*/',(vendor/'three.min.js').read_text(),'</script><script>'])
for name in 'base fleet music intro breach effects game response prologue outro controls'.split():
    parts.append((src/(name+'.js')).read_text(encoding='utf-8'))
parts.append('</script></html>')
html = '\n'.join(parts)
assert 'file:///' not in html and '/Users/' not in html
(dest/'index.html').write_text(html,encoding='utf-8')
print(f'Built {len(html.encode("utf-8")):,} bytes')
