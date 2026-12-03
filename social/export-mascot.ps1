# Exports Factie in all 6 poses as print-ready PNGs with transparent backgrounds to social/png/mascot/.
#   factie-<pose>.png          plain character
#   factie-<pose>-sticker.png  with a white die-cut outline (for stickers)
# Each is 2400x2520 px: 8 x 8.4 in at 300 dpi. Drawn from the same code as the website (docs/script.js).
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File social\export-mascot.ps1
$ErrorActionPreference = 'Continue' # Edge prints harmless warnings to stderr
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path $here 'png\mascot'
New-Item -ItemType Directory -Force $out | Out-Null
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$profile = Join-Path $env:TEMP 'fof-export-profile'
$page = ([Uri](Join-Path $here 'mascot.html')).AbsoluteUri
foreach ($pose in 'wave', 'phone', 'magnifier', 'heart', 'star', 'sleep') {
  foreach ($style in 'plain', 'sticker') {
    $name = if ($style -eq 'plain') { "factie-$pose.png" } else { "factie-$pose-sticker.png" }
    $file = Join-Path $out $name
    if (Test-Path $file) { Remove-Item $file }
    & $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=4 `
      --default-background-color=00000000 --allow-file-access-from-files `
      "--user-data-dir=$profile" "--window-size=600,630" --virtual-time-budget=4000 `
      "--screenshot=$file" "${page}?pose=$pose&style=$style" 2>$null | Out-Null
    Start-Sleep -Milliseconds 300
    if (Test-Path $file) { "saved $name" } else { "FAILED $name" }
  }
}
