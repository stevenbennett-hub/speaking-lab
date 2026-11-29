# Speaking Lab review build: a tiny web server for this Windows computer only (http://localhost), using the PowerShell
# that ships with Windows 10 and 11 (Windows PowerShell 5.1; no installation, no administrator rights).
# The Windows counterpart of tools/review/serve.pl (Nov 28, 2026). Serves the folder it is given, supports byte ranges
# (needed to play and scrub audio), never lists folders, never serves files outside the folder, and stops when its window
# closes.   powershell -NoProfile -ExecutionPolicy Bypass -File serve.ps1 FOLDER [PORT]
# NOTE: written without a Windows machine to test on; the Mac kit's Perl server is the tested route.
param([string]$Root = "site", [int]$Port = 8768)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $Root).ProviderPath.TrimEnd('\')
$types = @{
  html = 'text/html; charset=utf-8'; js = 'text/javascript; charset=utf-8'; css = 'text/css; charset=utf-8';
  json = 'application/json; charset=utf-8'; svg = 'image/svg+xml'; webp = 'image/webp'; png = 'image/png'; jpg = 'image/jpeg';
  jpeg = 'image/jpeg'; gif = 'image/gif'; ico = 'image/x-icon'; mp3 = 'audio/mpeg'; mp4 = 'video/mp4'; vtt = 'text/vtt; charset=utf-8';
  woff2 = 'font/woff2'; woff = 'font/woff'; ttf = 'font/ttf'; txt = 'text/plain; charset=utf-8'; pdf = 'application/pdf'; wav = 'audio/wav'
}
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")      # localhost only: other computers cannot connect
try { $listener.Start() } catch {
  Write-Host "Port $Port is busy. Close the other Speaking Lab window (or restart the computer) and try again."; exit 1
}
Write-Host "Speaking Lab review build: http://localhost:$Port/review.html  (close this window to stop)"
$buf = New-Object byte[] 65536
while ($listener.IsListening) {
  $ctx = $listener.GetContext(); $req = $ctx.Request; $res = $ctx.Response
  try {
    if ($req.HttpMethod -ne 'GET' -and $req.HttpMethod -ne 'HEAD') { $res.StatusCode = 405; continue }
    $u = [Uri]::UnescapeDataString($req.Url.AbsolutePath); if ($u -eq '/') { $u = '/review.html' }
    $rel = $u.TrimStart('/') -replace '/', '\'
    $f = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $rel))
    if (-not $f.StartsWith($root + '\', [StringComparison]::OrdinalIgnoreCase) -or -not [IO.File]::Exists($f)) {
      $res.StatusCode = 404; $b = [Text.Encoding]::UTF8.GetBytes('Not found'); $res.ContentType = 'text/plain'
      $res.ContentLength64 = $b.Length; if ($req.HttpMethod -eq 'GET') { $res.OutputStream.Write($b, 0, $b.Length) }; continue
    }
    $ext = [IO.Path]::GetExtension($f).TrimStart('.').ToLowerInvariant()
    $t = $types[$ext]; if (-not $t) { $t = 'application/octet-stream' }
    $size = (New-Object IO.FileInfo $f).Length; [int64]$a = 0; [int64]$z = $size - 1; $code = 200
    $range = $req.Headers['Range']
    if ($range -and $range -match '^bytes=(\d*)-(\d*)$') {
      if ($Matches[1] -eq '') { $a = $size - [int64]$Matches[2]; $z = $size - 1 }
      else { $a = [int64]$Matches[1]; if ($Matches[2] -eq '') { $z = $size - 1 } else { $z = [int64]$Matches[2] } }
      if ($z -ge $size) { $z = $size - 1 }
      if ($a -gt $z -or $a -lt 0) { $res.StatusCode = 416; $res.AddHeader('Content-Range', "bytes */$size"); continue }
      $code = 206
    }
    $res.StatusCode = $code; $res.ContentType = $t
    $res.AddHeader('Accept-Ranges', 'bytes'); $res.AddHeader('Cache-Control', 'no-cache')
    if ($code -eq 206) { $res.AddHeader('Content-Range', "bytes $a-$z/$size") }
    [int64]$left = $z - $a + 1; $res.ContentLength64 = $left
    if ($req.HttpMethod -eq 'GET') {
      $fs = [IO.File]::Open($f, 'Open', 'Read', 'ReadWrite')
      try {
        [void]$fs.Seek($a, 'Begin')
        while ($left -gt 0) {
          $n = $fs.Read($buf, 0, [int][Math]::Min([int64]$buf.Length, $left)); if ($n -le 0) { break }
          $res.OutputStream.Write($buf, 0, $n); $left -= $n
        }
      } finally { $fs.Close() }
    }
  } catch {
    # A browser that stops a download early (normal when scrubbing audio) ends up here; keep serving.
  } finally {
    try { $res.Close() } catch { }
  }
}
