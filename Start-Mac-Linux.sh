#!/usr/bin/env sh
cd "$(dirname "$0")" || exit 1
if command -v python3 >/dev/null 2>&1; then
  exec python3 serve.py
elif command -v node >/dev/null 2>&1; then
  exec node server.mjs
else
  printf '%s\n' "Python 3 or Node.js is required. See README.txt."
  exit 1
fi
