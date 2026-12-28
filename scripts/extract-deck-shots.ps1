param(
  [string]$WorkspaceDir = "c:\Users\a.attallah\OneDrive - Tatweer\Desktop\Demo-Fazaa 2411\fazaa-meeting-workspace"
)

Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing

$ParentDir = Split-Path -Parent $WorkspaceDir
$OutRoot = Join-Path $WorkspaceDir "public\deck-shots"
$ManifestPath = Join-Path $WorkspaceDir "src\data\deckShotsManifest.json"

New-Item -ItemType Directory -Force -Path "$OutRoot\fu","$OutRoot\pp","$OutRoot\ws" | Out-Null

# Helper: JPEG encoder quality 84
$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" } | Select-Object -First 1
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]84)

function Save-OptimizedJpeg([byte[]]$bytes, [string]$outPath) {
  $ms = New-Object System.IO.MemoryStream(,$bytes)
  $img = [System.Drawing.Image]::FromStream($ms)
  try {
    $w = $img.Width
    $h = $img.Height
    # Skip Fazaa template logos (530x560, 484x512), small icons, or thin strips
    if (($w -le 620 -and $h -le 620) -or $h -lt 260 -or ($w -eq 530 -and $h -eq 560) -or ($w -eq 484 -and $h -eq 512)) {
      return $null
    }
    $maxW = 1440
    $targetW = $w
    $targetH = $h
    if ($w -gt $maxW) {
      $scale = $maxW / [double]$w
      $targetW = $maxW
      $targetH = [int][Math]::Round($h * $scale)
    }
    $bmp = New-Object System.Drawing.Bitmap($targetW, $targetH)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::White)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.DrawImage($img, 0, 0, $targetW, $targetH)
    $g.Dispose()
    $bmp.Save($outPath, $jpegCodec, $encParams)
    $bmp.Dispose()
    return @{ width = $targetW; height = $targetH; origWidth = $w; origHeight = $h }
  } finally {
    $img.Dispose()
    $ms.Dispose()
  }
}

function Normalize-Title([string]$t) {
  $clean = [System.Net.WebUtility]::HtmlDecode($t)
  return ($clean.ToLower() -replace "[^a-z0-9]+", " ").Trim()
}

function Sanitize-Key([string]$k) {
  $base = ($k -replace "^.*[/\\]", "") -replace "\.(png|jpg|jpeg|webp)$", ""
  $base = ($base -replace "^Shot\s+", "") -replace "^Screenshot:\s*", ""
  $base = ($base -replace "^v13-", "")
  $base = ($base.Trim() -replace "[^a-zA-Z0-9_-]+", "-").Trim("-").ToLower()
  return $base
}

# Parse FU build.js to map slide titles -> FU shot names
$fuBuildPath = Join-Path $WorkspaceDir "presentations\_build-scripts\manuals\fu\build.js"
$fuText = Get-Content -Raw -Path $fuBuildPath -Encoding UTF8
$fuTitleToShots = @{}

# Match shotSlide / stepsSlide / demo objects: title: '...', ... shot: '...'
$blockMatches = [regex]::Matches($fuText, "(?:shotSlide|stepsSlide|demo)\(\s*\{(.*?)\}\s*\)", [System.Text.RegularExpressions.RegexOptions]::Singleline)
foreach ($bm in $blockMatches) {
  $body = $bm.Groups[1].Value
  $tM = [regex]::Match($body, "title:\s*'((?:\\'|[^'])*)'")
  $sM = [regex]::Match($body, "shot:\s*'([^']+)'")
  if ($tM.Success -and $sM.Success) {
    $nt = Normalize-Title ($tM.Groups[1].Value -replace "\\'", "'")
    if (-not $fuTitleToShots.ContainsKey($nt)) { $fuTitleToShots[$nt] = @() }
    $fuTitleToShots[$nt] += $sM.Groups[1].Value
  }
}
# Match compareSlide objects: title: '...', left: { shot: '...' }, right: { shot: '...' }
$cmpMatches = [regex]::Matches($fuText, "compareSlide\(\s*\{(.*?)\}\s*\)", [System.Text.RegularExpressions.RegexOptions]::Singleline)
foreach ($cm in $cmpMatches) {
  $body = $cm.Groups[1].Value
  $tM = [regex]::Match($body, "title:\s*'((?:\\'|[^'])*)'")
  $sMs = [regex]::Matches($body, "shot:\s*'([^']+)'")
  if ($tM.Success -and $sMs.Count -gt 0) {
    $nt = Normalize-Title ($tM.Groups[1].Value -replace "\\'", "'")
    if (-not $fuTitleToShots.ContainsKey($nt)) { $fuTitleToShots[$nt] = @() }
    foreach ($sm in $sMs) { $fuTitleToShots[$nt] += $sm.Groups[1].Value }
  }
}
# Also match custom content('title') + prep('shot') blocks
$customMatches = [regex]::Matches($fuText, "content\(\s*'((?:\\'|[^'])*)'[^)]*\)(.*?)(?=\n\s*(?:await |content\(|divider\(|section\(|async function|\}\)\())", [System.Text.RegularExpressions.RegexOptions]::Singleline)
foreach ($cm in $customMatches) {
  $nt = Normalize-Title ($cm.Groups[1].Value -replace "\\'", "'")
  $pMs = [regex]::Matches($cm.Groups[2].Value, "prep\(\s*'([^']+)'")
  if ($pMs.Count -gt 0) {
    if (-not $fuTitleToShots.ContainsKey($nt)) { $fuTitleToShots[$nt] = @() }
    foreach ($pm in $pMs) {
      if ($fuTitleToShots[$nt] -notcontains $pm.Groups[1].Value) {
        $fuTitleToShots[$nt] += $pm.Groups[1].Value
      }
    }
  }
}

Write-Output "Parsed $($fuTitleToShots.Count) FU slide titles from manuals/fu/build.js"

$decks = @(
  @{ key = "pp"; label = "Partners Portal Manual (v1.3)"; path = Join-Path $WorkspaceDir "presentations\Fazaa-Demo-28Dec\English\Application Manuals\Fazaa-Partners-Portal-Demo-and-Manual.pptx" },
  @{ key = "fu"; label = "Fazaa Unified Manual"; path = Join-Path $ParentDir "Fazaa-Unified-FU-Demo-and-Manual.pptx" },
  @{ key = "ws"; label = "Fazaa Website Manual"; path = Join-Path $ParentDir "Fazaa-Website-Demo-and-Manual.pptx" }
)

$manifest = @()
$seenKeys = @{}

foreach ($deck in $decks) {
  if (-not (Test-Path $deck.path)) {
    Write-Warning "Missing deck: $($deck.path)"
    continue
  }
  $zip = [System.IO.Compression.ZipFile]::OpenRead($deck.path)
  $slides = $zip.Entries | Where-Object { $_.FullName -match "^ppt/slides/slide(\d+)\.xml$" } | Sort-Object { [int]([regex]::Match($_.FullName, "slide(\d+)").Groups[1].Value) }
  $deckExtracted = 0

  foreach ($s in $slides) {
    $sNum = [int]([regex]::Match($s.FullName, "slide(\d+)").Groups[1].Value)
    $sr = New-Object System.IO.StreamReader($s.Open())
    $xmlText = $sr.ReadToEnd(); $sr.Close()

    $relsPath = "ppt/slides/_rels/slide$sNum.xml.rels"
    $relsEntry = $zip.GetEntry($relsPath)
    $relMap = @{}
    if ($relsEntry) {
      $rr = New-Object System.IO.StreamReader($relsEntry.Open())
      $rXml = [xml]$rr.ReadToEnd(); $rr.Close()
      foreach ($rel in $rXml.Relationships.Relationship) {
        if ($rel.Target -like "../media/*") {
          $relMap[$rel.Id] = "ppt/media/" + ($rel.Target -replace "^\.\./media/", "")
        }
      }
    }

    # Pick slide title (longest clean heading text in first few <a:t> elements)
    $textRuns = [regex]::Matches($xmlText, "<a:t>([^<]+)</a:t>") | ForEach-Object { [System.Net.WebUtility]::HtmlDecode($_.Groups[1].Value).Trim() } | Where-Object { $_.Length -ge 3 -and $_ -notmatch "^Fazaa ·" -and $_ -notmatch "^\d+$" }
    $slideTitle = if ($textRuns.Count -gt 0) { $textRuns[0] } else { "$($deck.label) · Slide $sNum" }
    $normTitle = Normalize-Title $slideTitle

    $fuShotsForSlide = @(if ($deck.key -eq "fu" -and $fuTitleToShots.ContainsKey($normTitle)) { $fuTitleToShots[$normTitle] })

    $pics = [regex]::Matches($xmlText, "<p:pic>.*?</p:pic>", [System.Text.RegularExpressions.RegexOptions]::Singleline)
    $picIdx = 0
    foreach ($pm in $pics) {
      $pStr = $pm.Value
      $nameM = [regex]::Match($pStr, 'cNvPr[^>]*name="([^"]*)"')
      $descrM = [regex]::Match($pStr, 'cNvPr[^>]*descr="([^"]*)"')
      $ridM = [regex]::Match($pStr, 'r:embed="([^"]*)"')
      if (-not $ridM.Success) { continue }
      $mediaPath = $relMap[$ridM.Groups[1].Value]
      if (-not $mediaPath) { continue }
      $mEntry = $zip.GetEntry($mediaPath)
      if (-not $mEntry) { continue }

      $objName = if ($nameM.Success) { $nameM.Groups[1].Value } else { "" }
      $descr = if ($descrM.Success) { $descrM.Groups[1].Value } else { "" }

      # Skip obvious logo references
      if ($objName -match "logo" -or $descr -match "logo\.png") { continue }

      # Read media bytes
      $msIn = New-Object System.IO.MemoryStream
      $mStream = $mEntry.Open()
      $mStream.CopyTo($msIn)
      $mStream.Close()
      $bytes = $msIn.ToArray()
      $msIn.Dispose()

      # Derive clean shot key
      $rawKey = ""
      if ($deck.key -eq "pp" -and $objName -match "^Shot\s+(.+)$") {
        $rawKey = $matches[1]
      } elseif ($deck.key -eq "ws" -and $descr -and $descr -ne "Screenshot") {
        $rawKey = $descr
      } elseif ($deck.key -eq "fu" -and $picIdx -lt $fuShotsForSlide.Count) {
        $rawKey = $fuShotsForSlide[$picIdx]
      } else {
        $rawKey = "slide-$sNum-$($picIdx + 1)"
      }

      $safeKey = Sanitize-Key $rawKey
      if (-not $safeKey) { $safeKey = "slide-$sNum-$($picIdx + 1)" }
      $fullKey = "$($deck.key)/$safeKey"

      # Handle duplicate key on another slide gracefully
      if ($seenKeys.ContainsKey($fullKey)) {
        $picIdx++
        continue
      }

      $outFile = Join-Path $OutRoot "$($deck.key)\$safeKey.jpg"
      if (Test-Path $outFile) {
        $exImg = [System.Drawing.Image]::FromFile($outFile)
        $dims = @{ width = $exImg.Width; height = $exImg.Height }
        $exImg.Dispose()
      } else {
        $dims = Save-OptimizedJpeg $bytes $outFile
      }
      if ($null -eq $dims) { continue }

      $seenKeys[$fullKey] = $true
      $deckExtracted++
      $picIdx++

      $manifest += [PSCustomObject]@{
        shotKey = $fullKey
        shortKey = $safeKey
        portal = $deck.key.ToUpper()
        deckLabel = $deck.label
        slideNumber = $sNum
        slideTitle = $slideTitle
        imageUrl = "/deck-shots/$($deck.key)/$safeKey.jpg"
        width = $dims.width
        height = $dims.height
      }
    }
  }
  Write-Output "Extracted $deckExtracted real screenshots from $($deck.key.ToUpper())"
  $zip.Dispose()
}

$manifestJson = $manifest | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText($ManifestPath, $manifestJson, [System.Text.UTF8Encoding]::new($false))
Write-Output "Total extracted screenshots: $($manifest.Count) -> $ManifestPath"
