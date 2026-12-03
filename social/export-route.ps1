# Exports the winding route post in route.html to social/png/post-route.png (1080x1350).
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File social\export-route.ps1
$ErrorActionPreference = 'Continue' # Edge prints harmless warnings to stderr
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path $here 'png'
New-Item -ItemType Directory -Force $out | Out-Null
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$profile = Join-Path $env:TEMP 'fof-export-profile'
$page = ([Uri](Join-Path $here 'route.html')).AbsoluteUri
$file = Join-Path $out 'post-route.png'
& $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
  "--user-data-dir=$profile" "--window-size=1080,1350" --virtual-time-budget=6000 `
  "--screenshot=$file" $page 2>$null | Out-Null
Start-Sleep -Milliseconds 300
if (Test-Path $file) { "saved $(Split-Path -Leaf $file)" } else { "FAILED $(Split-Path -Leaf $file)" }
