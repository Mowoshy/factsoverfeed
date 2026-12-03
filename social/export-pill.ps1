# Exports the "factoverfeed" handle pill from the posts as transparent PNGs to social/png/mascot/:
#   factoverfeed-pill.png         solid white, no shadow (for printing)
#   factoverfeed-pill-shadow.png  with the posts' soft blue shadow (for digital use)
# Rendered at 8x, so the pill is about 2300 px wide: roughly 7.7 in at 300 dpi. Edges are trimmed to the pill.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File social\export-pill.ps1
$ErrorActionPreference = 'Continue' # Edge prints harmless warnings to stderr
Add-Type -AssemblyName System.Drawing
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path $here 'png\mascot'
New-Item -ItemType Directory -Force $out | Out-Null
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$profile = Join-Path $env:TEMP 'fof-export-profile'
$page = ([Uri](Join-Path $here 'pill.html')).AbsoluteUri
foreach ($style in 'print', 'shadow') {
  $name = if ($style -eq 'print') { 'factoverfeed-pill.png' } else { 'factoverfeed-pill-shadow.png' }
  $file = Join-Path $out $name
  $raw = Join-Path $env:TEMP "fof-$name"
  if (Test-Path $raw) { Remove-Item $raw }
  & $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=8 `
    --default-background-color=00000000 --allow-file-access-from-files `
    "--user-data-dir=$profile" "--window-size=400,160" --virtual-time-budget=4000 `
    "--screenshot=$raw" "${page}?style=$style" 2>$null | Out-Null
  Start-Sleep -Milliseconds 300
  if (-not (Test-Path $raw)) { "FAILED $name"; continue }
  # Trim the empty transparent space around the pill (keep a small margin)
  $img = New-Object System.Drawing.Bitmap $raw
  $rect = New-Object System.Drawing.Rectangle 0, 0, $img.Width, $img.Height
  $data = $img.LockBits($rect, 'ReadOnly', 'Format32bppArgb')
  $bytes = New-Object byte[] ($data.Stride * $img.Height)
  [Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
  $img.UnlockBits($data)
  $minX = $img.Width; $minY = $img.Height; $maxX = -1; $maxY = -1
  for ($y = 0; $y -lt $img.Height; $y += 2) {
    $row = $y * $data.Stride
    for ($x = 0; $x -lt $img.Width; $x += 2) {
      if ($bytes[$row + $x * 4 + 3] -gt 2) {
        if ($x -lt $minX) { $minX = $x }; if ($x -gt $maxX) { $maxX = $x }
        if ($y -lt $minY) { $minY = $y }; if ($y -gt $maxY) { $maxY = $y }
      }
    }
  }
  $m = 16
  $minX = [Math]::Max(0, $minX - $m); $minY = [Math]::Max(0, $minY - $m)
  $maxX = [Math]::Min($img.Width - 1, $maxX + $m); $maxY = [Math]::Min($img.Height - 1, $maxY + $m)
  $crop = $img.Clone((New-Object System.Drawing.Rectangle $minX, $minY, ($maxX - $minX + 1), ($maxY - $minY + 1)), 'Format32bppArgb')
  $img.Dispose()
  $crop.Save($file, [System.Drawing.Imaging.ImageFormat]::Png)
  "saved $name ($($crop.Width)x$($crop.Height))"
  $crop.Dispose(); Remove-Item $raw
}
