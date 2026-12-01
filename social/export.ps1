# Exports every post in posts.html to social/png/ as a full-size PNG, using headless Edge.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File social\export.ps1
$ErrorActionPreference = 'Continue' # Edge prints harmless warnings to stderr; don't treat them as failures
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path $here 'png'
New-Item -ItemType Directory -Force $out | Out-Null
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$profile = Join-Path $env:TEMP 'fof-export-profile'
$page = ([Uri](Join-Path $here 'posts.html')).AbsoluteUri

$posts = [ordered]@{
  'c1' = @(1080, 1350, '01-carousel-cover')
  'c2' = @(1080, 1350, '02-carousel-qualified')
  'c3' = @(1080, 1350, '03-carousel-side-effects')
  'c4' = @(1080, 1350, '04-carousel-story-or-evidence')
  'c5' = @(1080, 1350, '05-carousel-sponsored')
  'c6' = @(1080, 1350, '06-carousel-cta')
  'p1' = @(1080, 1350, 'post-8-to-1')
  'p2' = @(1080, 1350, 'post-side-effects')
  'p3' = @(1080, 1350, 'post-spot-the-post')
  's1' = @(1080, 1920, 'story-quiz')
  's2' = @(1080, 1920, 'story-professionals')
}
foreach ($id in $posts.Keys) {
  $w, $h, $name = $posts[$id]
  $file = Join-Path $out "$name.png"
  & $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
    "--user-data-dir=$profile" "--window-size=$w,$h" --virtual-time-budget=6000 `
    "--screenshot=$file" "$page#$id" 2>$null | Out-Null
  Start-Sleep -Milliseconds 300
  if (Test-Path $file) { "saved $name.png" } else { "FAILED $name" }
}
