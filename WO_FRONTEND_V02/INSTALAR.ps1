param([string]$ProjectRoot = (Get-Location).Path)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $ProjectRoot).Path
if (!(Test-Path -LiteralPath (Join-Path $root 'package.json')) -or !(Test-Path -LiteralPath (Join-Path $root 'src\app\(site)'))) { throw 'Abre la terminal en wood-origen antes de ejecutar este instalador.' }
$manifest = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'manifest.json') -Raw | ConvertFrom-Json
$entries = @($manifest.PSObject.Properties)
$conflicts = @()
foreach ($entry in $entries) {
  $target = Join-Path $root $entry.Name
  $source = Join-Path $PSScriptRoot $entry.Name
  if (!(Test-Path -LiteralPath $source -PathType Leaf)) { throw "Falta archivo del paquete: $($entry.Name)" }
  if ($null -eq $entry.Value) {
    if (Test-Path -LiteralPath $target) { $conflicts += $entry.Name }
  } elseif (!(Test-Path -LiteralPath $target -PathType Leaf)) { $conflicts += $entry.Name }
  elseif ((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLowerInvariant() -ne $entry.Value) { $conflicts += $entry.Name }
}
if ($conflicts.Count -gt 0) {
  Write-Host 'No se ha cambiado nada. Estos archivos son distintos a los del ZIP original:' -ForegroundColor Yellow
  $conflicts | ForEach-Object { Write-Host $_ }
  throw 'Conflicto de versiones. Comparte esta salida antes de continuar.'
}
$backup = Join-Path $env:LOCALAPPDATA ('WoodOrigenBackups\Frontend-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
New-Item -ItemType Directory -Path $backup -Force | Out-Null
foreach ($entry in $entries) {
  if ($null -ne $entry.Value) {
    $target = Join-Path $root $entry.Name
    $saved = Join-Path $backup $entry.Name
    New-Item -ItemType Directory -Path (Split-Path -Parent $saved) -Force | Out-Null
    Copy-Item -LiteralPath $target -Destination $saved
  }
}
$installed = @()
try {
  foreach ($entry in $entries) {
    $target = Join-Path $root $entry.Name
    $source = Join-Path $PSScriptRoot $entry.Name
    New-Item -ItemType Directory -Path (Split-Path -Parent $target) -Force | Out-Null
    $installed += $entry
    Copy-Item -LiteralPath $source -Destination $target -Force
  }
} catch {
  foreach ($entry in $installed) {
    $target = Join-Path $root $entry.Name
    if ($null -ne $entry.Value) { Copy-Item -LiteralPath (Join-Path $backup $entry.Name) -Destination $target -Force }
    elseif (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Force }
  }
  throw
}
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'manifest.json') -Destination (Join-Path $backup 'manifest.json')
$installedHashes = [ordered]@{}
foreach ($entry in $entries) { $installedHashes[$entry.Name] = (Get-FileHash -LiteralPath (Join-Path $root $entry.Name) -Algorithm SHA256).Hash }
$installedHashes | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $backup 'installed.json') -Encoding UTF8
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'RESTAURAR.ps1') -Destination (Join-Path $backup 'RESTAURAR.ps1')
Write-Host "FRONTEND INSTALADO. Archivos: $($entries.Count)" -ForegroundColor Green
Write-Host "Copia de seguridad: $backup"
Write-Host 'No se ha modificado la base de datos. No se ha ejecutado git, npm ni Copilot.'
Write-Host 'Comprueba con npm.cmd run typecheck y abre localhost:3000.'
