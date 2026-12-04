$ErrorActionPreference = 'Stop'
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root 'package.json'))) { throw 'Ejecuta desde la raiz wood-origen (donde esta package.json).' }
$masterRel = 'src/features/site/MasterCategory.tsx'
$masterPath = Join-Path $root $masterRel
$req = Join-Path $root 'src/features/site/RequestForm.tsx'
foreach($check in @($masterPath,$req,(Join-Path $root 'src/features/site/ProductListing.tsx'),(Join-Path $root 'src/lib/public.ts'))){if(-not(Test-Path -LiteralPath $check)){throw "No se reconoce la version instalada: falta $check. Sin cambios."}}
if(-not([IO.File]::ReadAllText($req).Contains('messagePrefix'))){throw 'RequestForm no admite messagePrefix. No se ha modificado nada.'}
$original=[IO.File]::ReadAllText($masterPath)
$marker='// WO_ESTUDIOS: integracion de categorias'
$pattern='export\s+(async\s+)?function\s+MasterCategory\s*\('
if($original.Contains($marker)){
  $patched=$original
} elseif([regex]::Matches($original,$pattern).Count -eq 1){
  $patched='import { STUDIO_IDS, WoodStudioCategory } from "./WoodStudios";' + "`r`n" + [regex]::Replace($original,$pattern,'${1}function LegacyMasterCategory(')
  $patched += "`r`n" + $marker + "`r`n" + 'export async function MasterCategory(props: Parameters<typeof LegacyMasterCategory>[0]) { if (STUDIO_IDS.includes(props.category.id)) return <WoodStudioCategory {...props}/>; return <LegacyMasterCategory {...props}/>; }' + "`r`n"
} else { throw 'MasterCategory tiene otra estructura. No se ha modificado nada. Comparte este mensaje y el archivo actual.' }
$payloadFile=Join-Path $PSScriptRoot 'payload.zip'
if(-not(Test-Path -LiteralPath $payloadFile)){throw 'Falta payload.zip. Descomprime el paquete completo.'}
$tmp=Join-Path ([IO.Path]::GetTempPath()) ('WO_ESTUDIOS_'+[guid]::NewGuid().ToString('N'))
$utf8=New-Object System.Text.UTF8Encoding($false)
try {
 Expand-Archive -LiteralPath $payloadFile -DestinationPath $tmp
 $paths=@(Get-ChildItem -LiteralPath $tmp -File -Recurse | ForEach-Object {$_.FullName.Substring($tmp.Length+1).Replace('\','/')})
 if($paths.Count -lt 10){throw 'Paquete incompleto.'}
 foreach($p in $paths){if(-not($p.StartsWith('src/') -or $p.StartsWith('public/images/wo-studios/'))){throw "Ruta no permitida: $p"}}
 $all=@($paths)+@($masterRel)
 $backup=Join-Path $root ('.wo-backups/estudios-'+(Get-Date -Format 'yyyyMMdd-HHmmss')+'-'+[guid]::NewGuid().ToString('N').Substring(0,6))
 New-Item -ItemType Directory -Path $backup -Force | Out-Null
 $records=@()
 foreach($p in $all){$dst=Join-Path $root $p;$exists=Test-Path -LiteralPath $dst;$records += [pscustomobject]@{path=$p;existed=$exists};if($exists){$bak=Join-Path $backup ($p+'.bak');New-Item -ItemType Directory -Path (Split-Path -Parent $bak) -Force | Out-Null;[IO.File]::Copy($dst,$bak,$false)}}
 [IO.File]::WriteAllText((Join-Path $backup 'manifest.json'),(ConvertTo-Json -InputObject @($records) -Depth 3),$utf8)
 try {
  foreach($p in $paths){$dst=Join-Path $root $p;New-Item -ItemType Directory -Path (Split-Path -Parent $dst) -Force | Out-Null;[IO.File]::Copy((Join-Path $tmp $p),$dst,$true)}
  [IO.File]::WriteAllText($masterPath,$patched,$utf8)
  Write-Host 'INSTALACION COMPLETADA' -ForegroundColor Green
  Write-Host "Copia de seguridad: $backup"
  Write-Host 'Verifica: npm.cmd run typecheck'
  Write-Host 'http://localhost:3000/categorias/tarimas'
  Write-Host 'http://localhost:3000/revestimientos'
  Write-Host 'http://localhost:3000/vallas'
  Write-Host 'http://localhost:3000/celosias'
  Write-Host 'http://localhost:3000/cerramientos'
 } catch {
  foreach($r in $records){$dst=Join-Path $root $r.path;if($r.existed){[IO.File]::Copy((Join-Path $backup ($r.path+'.bak')),$dst,$true)}elseif(Test-Path -LiteralPath $dst){Remove-Item -LiteralPath $dst -Force}}
  throw
 }
} finally {if(Test-Path -LiteralPath $tmp){Remove-Item -LiteralPath $tmp -Recurse -Force}}
