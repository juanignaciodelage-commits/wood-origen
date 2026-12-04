param([string]$ProjectRoot = (Get-Location).Path)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $ProjectRoot).Path
if (!(Test-Path -LiteralPath (Join-Path $root 'src\app\(site)'))) { throw 'Abre primero la terminal del proyecto.' }
$manifest = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'manifest.json') -Raw | ConvertFrom-Json
$hashes = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'installed.json') -Raw | ConvertFrom-Json
foreach ($entry in $manifest.PSObject.Properties) {
 $target = Join-Path $root $entry.Name
 if (!(Test-Path -LiteralPath $target) -or (Get-FileHash -LiteralPath $target).Hash -ne $hashes.PSObject.Properties[$entry.Name].Value) { throw "Cambio posterior detectado: $($entry.Name). No se restaura nada." }
 if ($null -ne $entry.Value -and !(Test-Path -LiteralPath (Join-Path $PSScriptRoot $entry.Name))) { throw "Falta respaldo: $($entry.Name)" }
}
foreach ($entry in $manifest.PSObject.Properties) {
 $target = Join-Path $root $entry.Name
 if ($null -eq $entry.Value) { Remove-Item -LiteralPath $target -Force }
 else { Copy-Item -LiteralPath (Join-Path $PSScriptRoot $entry.Name) -Destination $target -Force }
}
Write-Host 'Frontend anterior restaurado.' -ForegroundColor Green
