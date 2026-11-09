[CmdletBinding()]
param([Parameter(Mandatory)][string]$BackupArchive, [string]$EnvFile, [string]$ProjectName = "solutionbench", [switch]$Force)
. (Join-Path $PSScriptRoot 'operations-common.ps1')
if (-not $Force) { throw 'Restore replaces persistent state. Review the archive and supply -Force.' }
$context = New-OperationsContext $EnvFile $ProjectName
$temporary = Join-Path ([IO.Path]::GetTempPath()) ("solutionbench-restore-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $temporary | Out-Null
Expand-Archive -LiteralPath ([IO.Path]::GetFullPath($BackupArchive)) -DestinationPath $temporary
$manifest = Get-Content -LiteralPath (Join-Path $temporary 'manifest.json') -Raw | ConvertFrom-Json
if ($manifest.api_version -ne 'solutionbench/backup/v2') { throw 'Restore requires a coordinated v2 backup; legacy live-volume copies need manual migration.' }
$expectedFiles = @('database.dump','minio.tar','redis.tar','manifest.json')
$verified = @{}
foreach ($line in Get-Content -LiteralPath (Join-Path $temporary 'checksums.sha256')) {
    if ($line -notmatch '^([0-9a-f]{64})  ([a-z.]+)$') { throw 'Malformed checksum entry' }
    $hash = $Matches[1]; $name = $Matches[2]
    if ($name -notin $expectedFiles -or $verified.ContainsKey($name)) { throw 'Unexpected or duplicate backup file' }
    if ((Get-FileHash -LiteralPath (Join-Path $temporary $name) -Algorithm SHA256).Hash.ToLowerInvariant() -ne $hash) { throw "Checksum mismatch: $name" }
    $verified[$name] = $true
}
if ($verified.Count -ne $expectedFiles.Count) { throw 'Incomplete backup checksums' }
$images = @(& $context.Docker @($context.Arguments) config --images)
if (@(Compare-Object $images @($manifest.images)).Count) { throw 'Restore image set differs from backup. Load and select the recorded versions first.' }
Invoke-Compose $context @('stop','web','api','worker','runner-code','redis','minio')
Invoke-Compose $context @('up','-d','--no-build','--pull','never','--wait','postgres')
$user = $context.Config.services.postgres.environment.POSTGRES_USER
$database = $context.Config.services.postgres.environment.POSTGRES_DB
Invoke-Compose $context @('cp',(Join-Path $temporary 'database.dump'),'postgres:/tmp/solutionbench.dump')
Invoke-Compose $context @('exec','-T','postgres','pg_restore','-U',$user,'-d',$database,'--clean','--if-exists','--exit-on-error','/tmp/solutionbench.dump')
Copy-VolumeArchive $context 'minio' (Join-Path $temporary 'minio.tar') -Restore
Copy-VolumeArchive $context 'redis' (Join-Path $temporary 'redis.tar') -Restore
$actual = Get-DatabaseEvidence $context
foreach ($key in @('migration_version','dirty','runs','cases','artifacts','results','dataset_hash','artifact_hash')) {
    if ($actual.$key -ne $manifest.database_evidence.$key) { throw "Restore evidence mismatch: $key" }
}
Write-Output 'State restored and database evidence verified. Services remain stopped for review.'
