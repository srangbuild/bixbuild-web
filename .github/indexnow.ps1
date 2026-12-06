# indexnow.ps1 - tells the search engines of the IndexNow protocol (Bing, Yandex, Naver, Seznam, Yep) which pages changed in an upload.
# It runs in GitHub Actions after each push to main (.github/workflows/indexnow.yml). It also runs on a computer (see -DryRun).
# Google is not part of IndexNow. Google reads sitemap.xml by itself (robots.txt names it) and uses the lastmod dates.
# The key below is NOT a secret. The protocol needs it in public: the same text is in the file <key>.txt of the site.
# Only pages that are in sitemap.xml are sent. A page is sent after the live site has the same bytes as the repository.
param(
  [string]$Root = '.',          # folder with the files of the site (the repository)
  [string[]]$Changed = @(),     # files that changed in this upload: paths from the root, with /
  [switch]$All,                 # send every page of sitemap.xml
  [switch]$DryRun,              # print what would be sent, send nothing
  [string]$CheckBase = '',      # where to read the live pages from (default: the site). For a test: http://localhost:8765
  [int]$Tries = 40,             # how many times to look at the live site
  [int]$WaitSec = 15            # seconds between two looks
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Root = (Resolve-Path -LiteralPath $Root).Path
# 6 Dec 2026 (S2b, two domains): the host is the custom domain of this repository (its CNAME file), never a fixed name.
# 6 Dec 2026 (S2c): this repository serves bixbuild.com. There is no mirror copy of the site: the old domain only
# redirects (301) to bixbuild.com. Only pages of the own host (CNAME) are sent, so a copy under another host sends nothing.
if (-not (Test-Path -LiteralPath (Join-Path $Root 'CNAME'))) { 'No CNAME file: the site has no custom domain. Nothing is sent.'; return }
$inHost = ([IO.File]::ReadAllLines((Join-Path $Root 'CNAME'))[0]).Trim()
$inKey = 'a22c50c2cf3441afac49235aec2498a4'
$inSite = "https://$inHost"
$inKeyFile = "$inKey.txt"
$inApi = 'https://api.indexnow.org/indexnow'
if (-not $CheckBase) { $CheckBase = $inSite }

# the file of a page address: https://<host>/ = index.html
function Get-InFile([string]$url) {
  $path = $url.Substring($inSite.Length).TrimStart('/')
  if ($path) { return $path }
  return 'index.html'
}

# true when the live copy of a file has the same bytes as the file of the repository
function Test-InLive([string]$file) {
  $tmp = [IO.Path]::GetTempFileName()
  try {
    $path = if ($file -eq 'index.html') { '' } else { $file }
    Invoke-WebRequest -UseBasicParsing -Uri ("$CheckBase/$path" + '?v=' + [DateTime]::UtcNow.Ticks) -OutFile $tmp -TimeoutSec 30
    $live = (Get-FileHash -LiteralPath $tmp -Algorithm SHA256).Hash
    return $live -eq (Get-FileHash -LiteralPath (Join-Path $Root $file) -Algorithm SHA256).Hash
  } catch {
    return $false
  } finally {
    Remove-Item -LiteralPath $tmp -Force -ErrorAction SilentlyContinue
  }
}

$inMap = [IO.File]::ReadAllText((Join-Path $Root 'sitemap.xml'))
$inPages = @([regex]::Matches($inMap, '<loc>([^<]+)</loc>') | ForEach-Object { $_.Groups[1].Value.Trim() } | Where-Object { $_.StartsWith("$inSite/") })
$inSeed = $All -or ($Changed -contains $inKeyFile) # the upload that brings the key file sends every page once
$inUrls = @($inPages | Where-Object { $inSeed -or ($Changed -contains (Get-InFile $_)) })
"pages in sitemap.xml: $($inPages.Count) - changed files: $(@($Changed).Count) - pages to send: $($inUrls.Count)"
if (-not $inUrls.Count) { 'No page of the sitemap changed. Nothing is sent.'; return }

$inWait = New-Object System.Collections.Generic.List[string]
$inReady = New-Object System.Collections.Generic.List[string]
foreach ($u in $inUrls) { $inWait.Add($u) }
$inKeyLive = $false
for ($i = 1; $i -le $Tries; $i++) {
  if (-not $inKeyLive) { $inKeyLive = Test-InLive $inKeyFile }
  foreach ($u in @($inWait)) {
    if (Test-InLive (Get-InFile $u)) { $inReady.Add($u); [void]$inWait.Remove($u) }
  }
  "look $i of $Tries - live: $($inReady.Count) - not yet: $($inWait.Count) - key file live: $inKeyLive"
  if ($inKeyLive -and -not $inWait.Count) { break }
  if ($i -lt $Tries) { Start-Sleep -Seconds $WaitSec }
}

# a newer upload can change a page while this run waits: get the newest files and look one more time
if ($inWait.Count -and (Test-Path -LiteralPath (Join-Path $Root '.git'))) {
  git -C $Root pull --quiet
  foreach ($u in @($inWait)) {
    if (Test-InLive (Get-InFile $u)) { $inReady.Add($u); [void]$inWait.Remove($u) }
  }
}

if (-not $inKeyLive) { "The key file $inKeyFile is not on the live site. Nothing is sent."; exit 1 }
if ($inReady.Count) {
  $inBody = @{ host = $inHost; key = $inKey; keyLocation = "$inSite/$inKeyFile"; urlList = @($inReady) } | ConvertTo-Json -Depth 3
  if ($DryRun) {
    "DRY RUN - nothing is sent. This would go to ${inApi}:"
    $inBody
  } else {
    try {
      $inAnswer = Invoke-WebRequest -UseBasicParsing -Method Post -Uri $inApi -ContentType 'application/json; charset=utf-8' -Body $inBody -TimeoutSec 60
      "IndexNow answer $([int]$inAnswer.StatusCode) for $($inReady.Count) pages (200 = taken, 202 = taken and the key check is pending)"
    } catch {
      "IndexNow did not take the pages: $($_.Exception.Message)"
      exit 1
    }
  }
}
if ($inWait.Count) {
  "These pages are not the same on the live site as in the repository. They were not sent: $($inWait -join ' ')"
  exit 1
}
'Done.'
