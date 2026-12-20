#!/usr/bin/env python3
"""Run the static restaurant prototype on this computer only."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
import webbrowser

ROOT = Path(__file__).resolve().parent / "dist"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000, help="Preferred local port (default: 8000)")
    parser.add_argument("--no-browser", action="store_true", help="Do not open a browser automatically")
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("Port must be between 1 and 65535.")
    if not (ROOT / "index.html").is_file():
        raise SystemExit("dist/index.html is missing. Extract the whole ZIP before running.")
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    server = None
    for port in range(args.port, min(65536, args.port + 20)):
        try:
            server = ThreadingHTTPServer(("127.0.0.1", port), handler)
            break
        except OSError:
            continue
    if server is None:
        raise SystemExit("Could not find a local port. Use --port 9000 to try again.")
    url = f"http://127.0.0.1:{server.server_port}/"
    print("\nTHE KATHMANDU - local prototype", flush=True)
    print(f"Open {url} in your browser.", flush=True)
    print("Keep this window open. Press Ctrl+C to stop.\n", flush=True)
    if not args.no_browser:
        threading.Thread(target=lambda: webbrowser.open(url), daemon=True).start()
    try:
        with server:
            server.serve_forever()
    except KeyboardInterrupt:
        print("\nLocal server stopped.")


if __name__ == "__main__":
    main()
