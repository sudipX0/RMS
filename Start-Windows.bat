@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>&1
if not errorlevel 1 (
  py -3 --version >nul 2>&1
  if not errorlevel 1 (
    py -3 serve.py
    goto done
  )
)
where python >nul 2>&1
if not errorlevel 1 (
  python --version >nul 2>&1
  if not errorlevel 1 (
    python serve.py
    goto done
  )
)
where node >nul 2>&1
if not errorlevel 1 (
  node server.mjs
  goto done
)
echo Python 3 or Node.js is required.
echo Install either from its official website, then run this file again.
echo See README.txt for detailed instructions.
:done
pause
