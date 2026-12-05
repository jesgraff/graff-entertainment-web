"""Install or refresh the analytics loader in the static site. Defaults to a disabled preview."""
import argparse, html, os, re, subprocess
from pathlib import Path
from urllib.parse import urlsplit
p=argparse.ArgumentParser()
p.add_argument('--website-id')
p.add_argument('--tracker')
opt=p.parse_args()
if bool(opt.website_id) != bool(opt.tracker):
    p.error('supply both --website-id and --tracker, or neither')
if opt.website_id:
    if not re.fullmatch(r'[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}', opt.website_id, re.I):
        p.error('invalid website ID')
    tracker=urlsplit(opt.tracker)
    if tracker.scheme != 'https' or not re.fullmatch(r'(?:[\w-]+\.)*umami\.is',tracker.netloc):
        p.error('expected an HTTPS Umami Cloud tracker')
files=subprocess.check_output(['git','ls-files','-z','*.html']).decode().split('\0')
marker='<!-- graff-analytics -->'
for name in filter(None,files):
    path=Path(name)
    original=path.read_bytes().decode('utf-8')
    content=re.sub(r'<!-- graff-analytics -->[^\r\n<]*<script [^>]+></script>\r?\n?', '', original)
    src=os.path.relpath('assets/graff-analytics.js',path.parent)
    attrs='' if not opt.website_id else ' data-website-id="'+html.escape(opt.website_id,quote=True)+'" data-tracker="'+html.escape(opt.tracker,quote=True)+'"'
    if content.lower().count('</body>') != 1: raise ValueError(f'No unique body in {name}')
    new=content.replace('</body>',f'{marker}<script defer src="{src}"{attrs}></script>\n</body>')
    path.write_bytes(new.encode('utf-8'))
print(f'Updated {len(files)-1} HTML pages ('+('enabled' if opt.website_id else 'disabled')+')')
