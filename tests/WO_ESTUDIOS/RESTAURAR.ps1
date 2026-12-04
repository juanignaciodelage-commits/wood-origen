param([Parameter(Mandatory=$true)][string]$Backup)
$ErrorActionPreference='Stop'
$root=(Get-Location).Path
if(-not(Test-Path -LiteralPath (Join-Path $root 'package.json'))){throw 'Ejecuta desde wood-origen.'}
$backupPath=(Resolve-Path -LiteralPath $Backup).Path
$records=Get-Content -LiteralPath (Join-Path $backupPath 'manifest.json') -Raw | ConvertFrom-Json
foreach($r in $records){$dst=Join-Path $root $r.path;if($r.existed){[IO.File]::Copy((Join-Path $backupPath ($r.path+'.bak')),$dst,$true)}elseif(Test-Path -LiteralPath $dst){Remove-Item -LiteralPath $dst -Force}}
Write-Host 'Restaurado. No se ha tocado la base de datos.'
