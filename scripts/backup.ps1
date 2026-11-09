[CmdletBinding()]
param([Parameter(Mandatory)][string]$OutputDirectory, [string]$EnvFile, [string]$ProjectName = "solutionbench")
. (Join-Path $PSScriptRoot 'operations-common.ps1')
$context = New-OperationsContext $EnvFile $ProjectName
$output = [IO.Path]::GetFullPath($OutputDirectory)
New-Item -ItemType Directory -Force -Path $output | Out-Null
$work = Join-Path $output ("solutionbench-backup-" + (Get-Date).ToUniversalTime().ToString('yyyyMMddTHHmmss') + '-' + [guid]::NewGuid().ToString('N').Substring(0,8))
New-Item -ItemType Directory -Path $work | Out-Null
$running = @(& $context.Docker @($context.Arguments) ps --services --status running)
try {
    Invoke-Compose $context @('stop', 'web', 'api', 'worker', 'runner-code')
    $evidence = Get-DatabaseEvidence $context
    if ($evidence.dirty) { throw 'Cannot back up a dirty migration' }
    $user = $context.Config.services.postgres.environment.POSTGRES_USER
    $database = $context.Config.services.postgres.environment.POSTGRES_DB
    Invoke-Compose $context @('exec','-T','postgres','pg_dump','-U',$user,'-d',$database,'-Fc','-f','/tmp/solutionbench.dump')
    Invoke-Compose $context @('cp','postgres:/tmp/solutionbench.dump',(Join-Path $work 'database.dump'))
    Invoke-Compose $context @('stop','redis','minio')
    Copy-VolumeArchive $context 'minio' (Join-Path $work 'minio.tar')
    Copy-VolumeArchive $context 'redis' (Join-Path $work 'redis.tar')
    $images = @(& $context.Docker @($context.Arguments) config --images)
    [ordered]@{ api_version='solutionbench/backup/v2'; created_at=(Get-Date).ToUniversalTime().ToString('o'); platform_version=(Get-Content (Join-Path $context.Repository 'VERSION') -Raw).Trim(); images=$images; database_evidence=$evidence } | ConvertTo-Json -Depth 10 | Set-Content -Encoding utf8 (Join-Path $work 'manifest.json')
    Get-ChildItem -LiteralPath $work -File | Where-Object Name -ne 'checksums.sha256' | ForEach-Object { "$((Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant())  $($_.Name)" } | Set-Content -Encoding ascii (Join-Path $work 'checksums.sha256')
    $archive = "$work.zip"
    Compress-Archive -Path (Join-Path $work '*') -DestinationPath $archive
    Write-Output $archive
} finally {
    if ($running.Count) { Invoke-Compose $context (@('start') + $running) }
}
