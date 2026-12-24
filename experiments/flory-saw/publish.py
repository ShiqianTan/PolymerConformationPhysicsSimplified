"""Rebuild the independent lecture and viewer from Markdown and saved walks."""
from pathlib import Path
import re
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parent
lab = root / 'SAW' / 'trajectory_10min'
public = root.parents[1] / 'docs' / 'flory-saw'
public.mkdir(exist_ok=True)
source = 'https://github.com/ShiqianTan/PolymerConformationPhysicsSimplified/blob/main/experiments/flory-saw/'
site = 'https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/flory-saw/'
subprocess.run([sys.executable, 'paths_io.py'], cwd=lab, check=True)
subprocess.run([sys.executable, 'build.py'], cwd=lab, check=True)
shutil.copyfile(lab / 'SAW.html', public / 'lab.html')

# The repository and Pages have separate roots. Keep an explicit check on
# source links before rewriting them to the corresponding public locations.
text = (root / 'README.md').read_text()
text = text[:text.index('\n')] + '\n\n' + text[text.index('**三维良溶剂'):]
for link in re.findall(r'\]\(([^)]+)\)', text):
    if not link.startswith(('http:', 'https:', '#')):
        assert (root / link).is_file(), link
text = text.replace(']('+site+'lab.html)', '](lab.html)')
text = text.replace('](../../docs/flory-saw/', '](').replace('](SAW/', ']('+source+'SAW/')
text = re.sub(r'^## (\d+)\. (.+)$', r'## \1. \2 {#s\1}', text, flags=re.M)
content = subprocess.run(
    ['pandoc', '-f', 'markdown+tex_math_dollars', '-t', 'html5', '--mathml',
     '--wrap=none', '--fail-if-warnings'], input=text, text=True,
    capture_output=True)
if content.returncode:
    sys.exit(content.stderr)
assert content.stdout.count('<h2 ') == 7 and '$' not in content.stdout
html = (root / 'lecture.html.in').read_text().replace('<!-- ARTICLE -->', content.stdout)
(public / 'index.html').write_text(html)
