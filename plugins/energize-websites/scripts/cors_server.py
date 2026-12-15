"""Serve a local folder to the WordPress admin tab in the in-app browser.

The in-app browser has no file-upload control, so the WP admin page fetch()es files from here
and POSTs them to the WordPress REST API. Localhost only; stop it when you're done.

Usage (run in the background):  python3 -I cors_server.py <folder> <https://site-origin> [port]
From the WP tab:                 fetch('http://localhost:4400/<file>')   # no extra fetch options
"""
import functools
import http.server
import sys

folder, origin = sys.argv[1], sys.argv[2]
port = int(sys.argv[3]) if len(sys.argv) > 3 else 4400


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()


http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Handler, directory=folder)).serve_forever()
