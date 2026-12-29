$ErrorActionPreference = 'Stop'
$srcDir = Join-Path $env:TEMP 'bravo-json'
New-Item -ItemType Directory -Force -Path $srcDir | Out-Null
$src = Join-Path $srcDir 'moskva.json'
Invoke-WebRequest -Uri 'https://dveri.com/export/json/moskva' -OutFile $src -UseBasicParsing
$data = Get-Content -Raw -Path $src -Encoding UTF8 | ConvertFrom-Json

$catById = @{}
foreach ($c in $data.categories) { $catById[[string]$c.id] = $c }
$colorById = @{}
foreach ($c in $data.colors) { $colorById[[string]$c.id] = [string]$c.title }
$glassById = @{}
foreach ($g in $data.glasses) { $glassById[[string]$g.id] = [string]$g.title }

function Round-Rub([double]$v) {
  if ($v -le 0) { return 0 }
  return [int][Math]::Floor($v + 0.5)
}
function Retail($price, $discount) {
  if ($null -eq $price) { return 0 }
  $d = 0.0
  if ($null -ne $discount -and [string]$discount -ne '') { $d = [double]$discount }
  return Round-Rub ([double]$price * (1 - $d / 100))
}
function Base-Retail($price) {
  if ($null -eq $price) { return 0 }
  return Round-Rub ([double]$price)
}
function Is-Hidden([object]$id) {
  $guard = 0
  $cur = $id
  while ($null -ne $cur -and [string]$cur -ne '' -and $guard -lt 8) {
    if ([int]$cur -eq 168) { return $true }
    $node = $catById[[string]$cur]
    if (-not $node) { return $false }
    $cur = $node.parent_id
    $guard++
  }
  return $false
}
function Picture($pictures) {
  if (-not $pictures) { return '' }
  $item = $pictures
  if ($pictures -is [System.Array]) { $item = @($pictures) | Select-Object -First 1 }
  if (-not $item) { return '' }
  foreach ($key in @('large', 'medium', 'normal', 'small')) {
    $v = $item.$key
    if ($v -is [System.Array]) { $v = @($v) | Select-Object -First 1 }
    $url = [string]$v
    if ($url -match '^https?://') { return $url }
  }
  return ''
}

$products = New-Object System.Collections.Generic.List[object]
$used = @{}
foreach ($p in $data.products) {
  if (Is-Hidden $p.category_id) { continue }
  $off = 0
  if ($null -ne $p.discount -and [string]$p.discount -ne '') { $off = [int][double]$p.discount }
  $price = Retail $p.price $p.discount
  $old = $null
  if ($off -gt 0) {
    $base = Base-Retail $p.price
    if ($base -gt $price) { $old = $base }
  }
  $opts = New-Object System.Collections.Generic.List[object]
  foreach ($o in @($p.options)) {
    if (-not $o.title) { continue }
    $oOff = 0
    if ($null -ne $o.discount -and [string]$o.discount -ne '') { $oOff = [int][double]$o.discount }
    $op = Retail $o.price $o.discount
    if ($op -le 0) { continue }
    $oOld = $null
    if ($oOff -gt 0) {
      $ob = Base-Retail $o.price
      if ($ob -gt $op) { $oOld = $ob }
    }
    $opts.Add(@{ t = [string]$o.title; p = $op; old = $oOld })
  }
  if ($opts.Count -gt 0) {
    $min = ($opts | Sort-Object p | Select-Object -First 1)
    $price = [int]$min.p
    $old = $min.old
  }
  if ($price -le 0) { continue }
  $max = $price
  foreach ($o in $opts) { if ($o.p -gt $max) { $max = $o.p } }
  $color = ''
  if ($p.color_id) { $color = $colorById[[string]$p.color_id] }
  $glass = ''
  if ($p.glass_id) { $glass = $glassById[[string]$p.glass_id] }
  $products.Add(@{
    id = [int]$p.id
    title = [string]$p.title
    cat = [int]$p.category_id
    price = [int]$price
    old = $old
    off = $off
    from = ($max -gt $price)
    img = (Picture $p.pictures)
    color = $color
    glass = $glass
    sku = [string]$p.vendor_code
    pos = $(if ($null -ne $p.position) { [int]$p.position } else { 0 })
    opts = $opts
  })
  $used[[string]$p.category_id] = $true
}

$unique = New-Object System.Collections.Generic.List[object]
$seen = @{}
foreach ($item in $products) {
  $sku = [string]$item.sku
  if (-not $sku) {
    $unique.Add($item)
    continue
  }
  $key = '{0}|{1}|{2}|{3}' -f $sku, $item.title, $item.color, $item.price
  if ($seen.ContainsKey($key)) { continue }
  $seen[$key] = $true
  $unique.Add($item)
}
$products = $unique
$used = @{}
foreach ($item in $products) { $used[[string]$item.cat] = $true }

$keep = @{}
foreach ($id in $used.Keys) {
  $cur = $id
  $guard = 0
  while ($null -ne $cur -and [string]$cur -ne '' -and $guard -lt 8) {
    $keep[[string]$cur] = $true
    $node = $catById[[string]$cur]
    if (-not $node) { break }
    $cur = $node.parent_id
    $guard++
  }
}
$categories = New-Object System.Collections.Generic.List[object]
foreach ($c in $data.categories) {
  if (-not $keep.ContainsKey([string]$c.id)) { continue }
  $parent = $null
  if ($null -ne $c.parent_id -and [string]$c.parent_id -ne '') { $parent = [int]$c.parent_id }
  $categories.Add(@{
    id = [int]$c.id
    title = [string]$c.title
    parent = $parent
    ord = $(if ($null -ne $c.lft) { [int]$c.lft } else { 0 })
  })
}

$catalog = @{
  updated = (Get-Date -Format 'dd.MM.yyyy')
  categories = $categories
  products = $products
}
$json = $catalog | ConvertTo-Json -Depth 6 -Compress
$outDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path $outDir 'catalog.js'
$utf8 = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText($out, "window.CATALOG = $json;`n", $utf8)
Write-Output ("categories={0} products={1} bytes={2}" -f $categories.Count, $products.Count, (Get-Item $out).Length)
$sample = $products | Where-Object { $_.sku -eq '169-1300' } | Select-Object -First 1
if ($sample) { Write-Output ("sample {0} price={1} old={2}" -f $sample.title, $sample.price, $sample.old) }
$sale = $products | Where-Object { $_.sku -eq '169-0166' } | Select-Object -First 1
if ($sale) { Write-Output ("sale {0} price={1} old={2} off={3}" -f $sale.title, $sale.price, $sale.old, $sale.off) }
