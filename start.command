#!/bin/zsh
set -eu
cd "${0:A:h}"
# Finder launches don't always include the Homebrew locations in PATH.
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
if command -v node >/dev/null && node -e 'process.exit(Number(process.versions.node.split(".")[0])>=20?0:1)' 2>/dev/null; then
  exec node dev.mjs --open
fi
# Fallback for Macs with Python 3 and no Node installation.
if command -v python3 >/dev/null && python3 -c 'import http.server' 2>/dev/null; then
  exec python3 -I -u - <<'PY'
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
import errno, re, subprocess, sys
class Luna(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map, '.ico':'image/x-icon',
                    '.webmanifest':'application/manifest+json'}
    def send_head(self):
        path=urlsplit(self.path).path
        if path not in ('/', '/index.html', '/favicon.ico', '/apple-touch-icon.png', '/site.webmanifest') and not re.fullmatch(
            r'/brand/[a-z0-9_-]+\.(?:png|jpg)|/moon-data/(?:tiles/\d+|[a-z0-9_-]+)\.js',path):
            return self.send_error(404)
        return super().send_head()
try:
    server=ThreadingHTTPServer(('127.0.0.1',3000),Luna)
except OSError as error:
    if error.errno!=errno.EADDRINUSE: raise
    server=ThreadingHTTPServer(('127.0.0.1',0),Luna)
url='http://127.0.0.1:%d/'%server.server_port
print('Luna is running at '+url+'\nKeep this window open. Press Control-C to stop.')
if sys.platform=='darwin':
    subprocess.run(['/usr/bin/open',url],check=False)
try: server.serve_forever()
except KeyboardInterrupt: pass
finally: server.server_close()
PY
fi
print "No Node.js or Python 3 was found. Opening the static page directly."
exec /usr/bin/open "$PWD/index.html"
