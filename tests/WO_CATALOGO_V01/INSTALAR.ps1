$ErrorActionPreference = 'Stop'
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root 'package.json')) -or -not (Test-Path -LiteralPath (Join-Path $root 'src\app'))) { throw 'Ejecuta este script desde la raiz de wood-origen.' }
$target = Join-Path $root 'public\wo-catalogo-importar.html'
if (-not (Test-Path -LiteralPath (Join-Path $root 'public'))) { New-Item -ItemType Directory -Path (Join-Path $root 'public') | Out-Null }
if (Test-Path -LiteralPath $target) { if ((Get-FileHash -LiteralPath $target).Hash -ne (Get-FileHash -LiteralPath (Join-Path $PSScriptRoot 'importar.html')).Hash) { throw 'Ya existe otra version de la herramienta. No se sobrescribe.' } }
else { Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'importar.html') -Destination $target }
Write-Host 'Herramienta instalada. No se han importado datos ni publicado productos.' -ForegroundColor Green
Write-Host 'Inicia sesion en el administrador, abre http://localhost:3000/wo-catalogo-importar.html y selecciona la carpeta WO_CATALOGO_V01.'
Start-Process 'http://localhost:3000/wo-catalogo-importar.html'
