# Put the recorded Unit 1 narration into the instructor review build on a WINDOWS computer.
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\windows\get-narration.ps1 site
# v2 (Nov 28, 2026; P0 fix after the first Windows 11 test: "1 of 1 recordings", then "Cannot index into a null array").
# Windows PowerShell 5.1 converts JSON arrays and empty objects differently from PowerShell 7, so this version never turns
# JSON into PowerShell objects:
#   - the list of the 406 recordings comes from tools\windows\narration-plan.tsv (one line each, made when the kit was built);
#   - speech-history pages are saved to a file and read with the .NET JavaScriptSerializer (fixed types: dictionaries
#     and arrays), always as UTF-8, so Spanish text matches exactly;
#   - recordings are matched by a SHA-256 of narrator voice + exact text (the newest take wins);
#   - the manifest site\data\narration.json is rebuilt from tools\windows\narration-base.json and the plan's ready-made
#     entries, by joining text. Re-running is safe and never deletes a downloaded file.
# It DOES NOT generate anything and spends no credits. The API key needs the "History: Read" permission. The key comes from
# ELEVENLABS_API_KEY if set, otherwise it is asked for (typed invisibly); it is kept in memory only, never written to disk.
# Exit codes: 0 = all recordings ready; 2 = some not ready (listed in narration-missing.txt); 1 = could not run.
param([string]$Site = "site")
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }
Add-Type -AssemblyName System.Web.Extensions
$API = 'https://api.elevenlabs.io'
if ($env:SL_NARRATION_API) {
  if ($env:SL_NARRATION_API -match '^http://127\.0\.0\.1:\d+$') { $API = $env:SL_NARRATION_API } else { Write-Host 'SL_NARRATION_API may only be a local test server.'; exit 1 }
}
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$utf8 = New-Object System.Text.UTF8Encoding $false
$site = (Resolve-Path -LiteralPath $Site).ProviderPath
$planFile = [IO.Path]::Combine($here, 'narration-plan.tsv'); $baseFile = [IO.Path]::Combine($here, 'narration-base.json')
if (-not [IO.File]::Exists($planFile) -or -not [IO.File]::Exists($baseFile)) { Write-Host 'The narration plan files are missing from tools\windows. Apply the Windows patch again.'; exit 1 }

# 1. The plan: every recording, one line each (no JSON parsing).
[string[]]$lines = [IO.File]::ReadAllLines($planFile, $utf8)
[string[]]$head = $lines[0].Split("`t")
if ($head.Length -ne 3 -or $head[0] -ne 'speaking-lab-narration-plan' -or $head[1] -ne '1') { Write-Host 'narration-plan.tsv is not a narration plan.'; exit 1 }
[int]$expected = [int]$head[2]
$ids = New-Object 'System.Collections.Generic.List[string]'; $langs = New-Object 'System.Collections.Generic.List[string]'
$rels = New-Object 'System.Collections.Generic.List[string]'; $keys = New-Object 'System.Collections.Generic.List[string]'
$frags = New-Object 'System.Collections.Generic.List[string]'
for ($i = 1; $i -lt $lines.Length; $i++) {
  if ($lines[$i].Length -eq 0) { continue }
  [string[]]$f = $lines[$i].Split("`t")
  if ($f.Length -ne 5) { Write-Host ("narration-plan.tsv line {0} is damaged." -f ($i + 1)); exit 1 }
  $ids.Add($f[0]); $langs.Add($f[1]); $rels.Add($f[2]); $keys.Add($f[3]); $frags.Add($f[4])
}
[int]$total = $ids.Count
if ($total -ne $expected -or $total -eq 0) { Write-Host ("The plan should list {0} recordings but lists {1}." -f $expected, $total); exit 1 }

function Test-Mp3([string]$file) {
  if (-not [IO.File]::Exists($file)) { return $false }
  if ((New-Object IO.FileInfo $file).Length -le 800) { return $false }
  $fs = [IO.File]::OpenRead($file); try { $b = New-Object byte[] 3; [void]$fs.Read($b, 0, 3) } finally { $fs.Close() }
  return (($b[0] -eq 0x49 -and $b[1] -eq 0x44 -and $b[2] -eq 0x33) -or ($b[0] -eq 0xFF -and ($b[1] -band 0xE0) -eq 0xE0))
}
$sha = [Security.Cryptography.SHA256]::Create()
function Get-Key([string]$voice, [string]$text) {
  $h = $sha.ComputeHash($utf8.GetBytes($voice + [char]0 + $text))
  return ([BitConverter]::ToString($h) -replace '-', '').ToLowerInvariant()
}
function Get-Dest([int]$i) { return [IO.Path]::Combine($site, $rels[$i]) }
# Replace a file without relying on Move-Item -Force (its overwrite behavior differs between PowerShell versions).
function Set-FileFrom([string]$from, [string]$to) { if ([IO.File]::Exists($to)) { [IO.File]::Delete($to) }; [IO.File]::Move($from, $to) }

$todo = New-Object 'System.Collections.Generic.List[int]'
for ($i = 0; $i -lt $total; $i++) { if (-not (Test-Mp3 (Get-Dest $i))) { $todo.Add($i) } }
[int]$already = $total - $todo.Count
Write-Host ("Unit 1 narration: {0} recordings in the plan; {1} already here; {2} to download." -f $total, $already, $todo.Count)

$notFound = New-Object 'System.Collections.Generic.List[int]'; $failed = New-Object 'System.Collections.Generic.List[int]'; [int]$downloaded = 0
if ($todo.Count -gt 0) {
  $key = $env:ELEVENLABS_API_KEY
  if (-not $key) {
    $sec = Read-Host 'ElevenLabs API key with History: Read permission (it is not shown or saved)' -AsSecureString
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
    try { $key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
  }
  $key = "$key".Trim(); if ($key -notmatch '^[A-Za-z0-9_\-]{10,200}$') { Write-Host 'No key was entered.'; exit 1 }
  $H = @{ 'xi-api-key' = $key }; $key = $null

  # 2. The speech history, page by page (saved to a temporary file and read as UTF-8).
  $want = New-Object 'System.Collections.Generic.HashSet[string]'
  foreach ($i in $todo) { [void]$want.Add($keys[$i]) }
  $best = New-Object 'System.Collections.Generic.Dictionary[string,string]'; $bestDate = New-Object 'System.Collections.Generic.Dictionary[string,double]'
  $ser = New-Object System.Web.Script.Serialization.JavaScriptSerializer; $ser.MaxJsonLength = [int]::MaxValue
  $tmp = [IO.Path]::Combine([IO.Path]::GetTempPath(), 'sl-history-' + [Guid]::NewGuid().ToString('N') + '.json')
  $after = $null; [int]$pages = 0
  Write-Host -NoNewline 'Reading your ElevenLabs speech history'
  try {
    while ($true) {
      $url = "$API/v1/history?page_size=1000"; if ($after) { $url += "&start_after_history_item_id=$after" }
      try { Invoke-WebRequest -Uri $url -Headers $H -OutFile $tmp -TimeoutSec 120 -UseBasicParsing }
      catch {
        $code = 0; try { $code = [int]$_.Exception.Response.StatusCode } catch { }
        Write-Host ''
        if ($code -eq 401 -or $code -eq 403) { Write-Host 'ElevenLabs refused the key. Check that it is correct and has the "History: Read" permission.' }
        else { Write-Host ('Could not read the speech history (' + $(if ($code) { "HTTP $code" } else { 'no connection' }) + '). Check the internet connection and try again.') }
        exit 1
      }
      $pages++; Write-Host -NoNewline '.'
      $page = $ser.DeserializeObject([IO.File]::ReadAllText($tmp, $utf8))
      $hist = $null; if ($page -is [System.Collections.IDictionary] -and $page.ContainsKey('history')) { $hist = $page['history'] }
      if ($null -ne $hist) {
        foreach ($it in $hist) {
          if (-not ($it -is [System.Collections.IDictionary])) { continue }
          $k = Get-Key ([string]$it['voice_id']) ([string]$it['text'])
          if (-not $want.Contains($k)) { continue }
          [double]$d = 0; if ($it.ContainsKey('date_unix') -and $null -ne $it['date_unix']) { $d = [double]$it['date_unix'] }
          if (-not $best.ContainsKey($k) -or $d -gt $bestDate[$k]) { $best[$k] = [string]$it['history_item_id']; $bestDate[$k] = $d }
        }
      }
      $more = ($page -is [System.Collections.IDictionary]) -and $page.ContainsKey('has_more') -and ($page['has_more'] -eq $true)
      $last = $null; if ($page -is [System.Collections.IDictionary] -and $page.ContainsKey('last_history_item_id')) { $last = [string]$page['last_history_item_id'] }
      if (-not $more -or -not $last -or $pages -ge 200) { break }
      $after = $last
    }
  } finally { Remove-Item -LiteralPath $tmp -ErrorAction SilentlyContinue }
  Write-Host ''

  # 3. Download each missing recording (free; nothing is generated). Existing good files are never touched.
  [int]$n = 0
  foreach ($i in $todo) {
    $n++
    if (-not $best.ContainsKey($keys[$i])) { $notFound.Add($i); continue }
    $dest = Get-Dest $i; [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($dest))
    try {
      Invoke-WebRequest -Uri ("$API/v1/history/" + $best[$keys[$i]] + "/audio") -Headers $H -OutFile "$dest.part" -TimeoutSec 120 -UseBasicParsing
      if (Test-Mp3 "$dest.part") { Set-FileFrom "$dest.part" $dest; $downloaded++ }
      else { Remove-Item -LiteralPath "$dest.part" -ErrorAction SilentlyContinue; $failed.Add($i) }
    } catch { Remove-Item -LiteralPath "$dest.part" -ErrorAction SilentlyContinue; $failed.Add($i) }
    if ($n % 25 -eq 0 -or $n -eq $todo.Count) { Write-Host ("  checked {0} of {1}: {2} downloaded" -f $n, $todo.Count, $downloaded) }
  }
  $H = $null
}

# 4. Rebuild the manifest from the template: every recording whose file is present, unreviewed (plays on this computer only).
$order = New-Object 'System.Collections.Generic.List[string]'
$parts = New-Object 'System.Collections.Generic.Dictionary[string,System.Collections.Generic.List[string]]'
[int]$ready = 0
for ($i = 0; $i -lt $total; $i++) {
  if (-not (Test-Mp3 (Get-Dest $i))) { continue }
  $ready++
  if (-not $parts.ContainsKey($ids[$i])) { $parts[$ids[$i]] = New-Object 'System.Collections.Generic.List[string]'; $order.Add($ids[$i]) }
  $parts[$ids[$i]].Add('"' + $langs[$i] + '":' + $frags[$i])
}
$sb = New-Object System.Text.StringBuilder; [void]$sb.Append('{')
for ($j = 0; $j -lt $order.Count; $j++) {
  if ($j -gt 0) { [void]$sb.Append(',') }
  [void]$sb.Append('"' + $order[$j] + '":{' + ($parts[$order[$j]] -join ',') + '}')
}
[void]$sb.Append('}')
$base = [IO.File]::ReadAllText($baseFile, $utf8)
if ($base.IndexOf('"__SL_ITEMS__"') -lt 0) { Write-Host 'narration-base.json is damaged. Apply the Windows patch again.'; exit 1 }
$nf = [IO.Path]::Combine($site, 'data\narration.json')
[IO.File]::WriteAllText("$nf.tmp", $base.Replace('"__SL_ITEMS__"', $sb.ToString()), $utf8)
Set-FileFrom "$nf.tmp" $nf

# 5. Summary and the list of recordings that are not ready.
$missFile = [IO.Path]::Combine((Split-Path $site -Parent), 'narration-missing.txt')
$miss = New-Object 'System.Collections.Generic.List[string]'
foreach ($i in $notFound) { $miss.Add($ids[$i] + ' (' + $langs[$i] + '): not found in your speech history') }
foreach ($i in $failed) { $miss.Add($ids[$i] + ' (' + $langs[$i] + '): download failed; run again to retry') }
Write-Host ''
Write-Host ("Unit 1 narration summary: {0} in the plan." -f $total)
Write-Host ("  Already here: {0}   Downloaded now: {1}   Not found in history: {2}   Failed: {3}" -f $already, $downloaded, $notFound.Count, $failed.Count)
Write-Host ("  Ready to play in the review site: {0} of {1}" -f $ready, $total)
if ($miss.Count -gt 0) {
  [IO.File]::WriteAllText($missFile, (($miss -join "`r`n") + "`r`n"), $utf8)
  Write-Host '  The recordings that are not ready are listed in narration-missing.txt. Everything else plays.'
  exit 2
}
if ($ready -lt $total) { Write-Host '  Some recordings are not ready yet; run this again.'; exit 2 }
Remove-Item -LiteralPath $missFile -ErrorAction SilentlyContinue
exit 0
