"""Optional local preview server. Only serve game files and the source archive."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

root = Path(__file__).resolve().parent
files = {"/" + path.name for path in root.glob("*.js")}
files.update("/"+p.name for p in root.glob("ost-*.mp3"))
files.update({"/", "/index.html", "/style.css", "/boxy-bois.zip", "/REVIEW.md"})

class GameFiles(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".md": "text/plain; charset=utf-8"}

    def send_head(self):
        if urlsplit(self.path).path not in files:
            self.send_error(404)
            return
        self.directory = str(root)
        return super().send_head()

if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", 3000), GameFiles).serve_forever()
