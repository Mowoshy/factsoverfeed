# Exports the seamless carousels in seamless.html to social/png/seamless/:
#   <name>-full.png   the whole 4320x1350 panorama (preview)
#   <name>-1..4.png   the four 1080x1350 slides to post, in order
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File social\export-seamless.ps1
$ErrorActionPreference = 'Continue' # Edge prints harmless warnings to stderr
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path $here 'png\seamless'
New-Item -ItemType Directory -Force $out | Out-Null
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$profile = Join-Path $env:TEMP 'fof-export-profile'
$page = ([Uri](Join-Path $here 'seamless.html')).AbsoluteUri
$names = @{ a = 'meet-the-posts'; b = 'four-questions'; c = 'before-and-after' }

function Shoot($hash, $w, $file) {
  & $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
    "--user-data-dir=$profile" "--window-size=$w,1350" --virtual-time-budget=6000 `
    "--screenshot=$file" "$page#$hash" 2>$null | Out-Null
  Start-Sleep -Milliseconds 300
  if (Test-Path $file) { "saved $(Split-Path -Leaf $file)" } else { "FAILED $(Split-Path -Leaf $file)" }
}
foreach ($id in 'a', 'b', 'c') {
  $n = $names[$id]
  Shoot $id 4320 (Join-Path $out "$n-full.png")
  1..4 | ForEach-Object { Shoot "$id-$_" 1080 (Join-Path $out "$n-$_.png") }
}
