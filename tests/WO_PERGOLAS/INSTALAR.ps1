$ErrorActionPreference = 'Stop'
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root 'package.json'))) { throw 'Ejecuta este script desde la raiz wood-origen.' }
$req = Join-Path $root 'src/features/site/RequestForm.tsx'
if (-not (Test-Path -LiteralPath $req)) { throw 'No se encuentra RequestForm.tsx. No se ha modificado nada.' }
if (-not ((Get-Content -LiteralPath $req -Raw).Contains('messagePrefix'))) { throw 'RequestForm no admite messagePrefix. No se ha modificado nada.' }
$backup = Join-Path $root ('.wo-backups/pergolas-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '-' + [guid]::NewGuid().ToString('N').Substring(0,6))
$paths = @('src/app/(site)/pergolas/page.tsx','src/features/site/PergolaStudio.tsx','src/features/site/PergolaStudio.module.css','public/images/wo-pergolas/concept.webp')
$category = 'src/app/(site)/categorias/[slug]/page.tsx'
$categoryPath = Join-Path $root $category
$patchCategory = $false
$utf8 = New-Object System.Text.UTF8Encoding($false)
if(Test-Path -LiteralPath $categoryPath){
  $original = [System.IO.File]::ReadAllText($categoryPath)
  if($original.Contains('woPergolaRedirect')) { Write-Host 'La redireccion ya existe.' }
  elseif($original -match 'const \{ slug \} = await params;\s*const search = await searchParams;'){
    $replacement = 'const { slug } = await params;' + "`n" + '  if (slug === "pergolas") woPergolaRedirect("/pergolas");' + "`n" + '  const search = await searchParams;'
    $patched = 'import { redirect as woPergolaRedirect } from "next/navigation";' + "`n" + [regex]::Replace($original,'const \{ slug \} = await params;\s*const search = await searchParams;',$replacement)
    $patchCategory = $true
  } else { Write-Warning 'Ruta antigua diferente de la esperada. No se modificara; abre /pergolas directamente.' }
}
foreach($p in $paths){if(-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot $p))){throw "Falta archivo de instalacion: $p"}}
$all = @($paths); if($patchCategory){$all += $category}
New-Item -ItemType Directory -Path $backup -Force | Out-Null
$records = @()
foreach($p in $all){
  $dst=Join-Path $root $p; $exists=Test-Path -LiteralPath $dst
  $records += [pscustomobject]@{path=$p;existed=$exists}
  if($exists){$bak=Join-Path $backup ($p+'.bak'); New-Item -ItemType Directory -Path (Split-Path -Parent $bak) -Force | Out-Null; [IO.File]::Copy($dst,$bak,$false)}
}
[IO.File]::WriteAllText((Join-Path $backup 'manifest.json'),(ConvertTo-Json -InputObject @($records) -Depth 3),$utf8)
try {
 foreach($p in $paths){$dst=Join-Path $root $p;New-Item -ItemType Directory -Path (Split-Path -Parent $dst) -Force | Out-Null;[IO.File]::Copy((Join-Path $PSScriptRoot $p),$dst,$true)}
 if($patchCategory){[IO.File]::WriteAllText($categoryPath,$patched,$utf8)}
 Write-Host 'Instalacion completada. Abre http://localhost:3000/pergolas' -ForegroundColor Green
 Write-Host "Copia de seguridad: $backup"
 Write-Host 'Ejecuta npm.cmd run typecheck para verificar en tu entorno.'
} catch {
 foreach($r in $records){$dst=Join-Path $root $r.path;if($r.existed){[IO.File]::Copy((Join-Path $backup ($r.path+'.bak')),$dst,$true)}elseif(Test-Path -LiteralPath $dst){Remove-Item -LiteralPath $dst -Force}}
 throw
}
