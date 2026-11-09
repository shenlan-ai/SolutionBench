[CmdletBinding()]
param([switch]$SkipBuild, [switch]$KeepRunning)
. (Join-Path $PSScriptRoot 'operations-common.ps1')
$repository = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$project = 'solutionbench-smoke-' + [guid]::NewGuid().ToString('N').Substring(0,8)
$work = Join-Path $repository '.codex-artifacts'
New-Item -ItemType Directory -Force -Path $work | Out-Null
$envFile = Join-Path ([IO.Path]::GetTempPath()) "$project.env"
function Get-FreePort {
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
    $listener.Start(); $port = $listener.LocalEndpoint.Port; $listener.Stop(); return $port
}
$apiPort = Get-FreePort; $webPort = Get-FreePort; $postgresPort = Get-FreePort; $minioPort = Get-FreePort
$token = [guid]::NewGuid().ToString('N')
@"
POSTGRES_DB=solutionbench
POSTGRES_USER=solutionbench
POSTGRES_PASSWORD=solutionbench-test-local
MINIO_ROOT_USER=solutionbench
MINIO_ROOT_PASSWORD=solutionbench-test-local
SOLUTIONBENCH_API_PORT=$apiPort
SOLUTIONBENCH_WEB_PORT=$webPort
SOLUTIONBENCH_POSTGRES_PORT=$postgresPort
SOLUTIONBENCH_REDIS_PORT=$(Get-FreePort)
SOLUTIONBENCH_MINIO_PORT=$minioPort
SOLUTIONBENCH_MINIO_CONSOLE_PORT=$(Get-FreePort)
SOLUTIONBENCH_API_TOKEN=$token
SOLUTIONBENCH_IMAGE_PREFIX=solutionbench-hardening
SOLUTIONBENCH_VERSION=local
"@ | Set-Content -Encoding utf8 $envFile
$context = New-OperationsContext $envFile $project
$go = Resolve-SolutionBenchTool go 'D:\Devtools\go\bin\go.exe'
Push-Location $repository
try {
    $arguments = @('up','-d','--wait','--wait-timeout','180')
    if (-not ($SkipBuild -or $env:SOLUTIONBENCH_SMOKE_SKIP_BUILD -eq 'true')) { $arguments += '--build' }
    Invoke-Compose $context $arguments
    foreach ($service in @('api','worker','runner-code','web')) {
        $image = $context.Config.services.$service.image
        $version = & $context.Docker image inspect $image --format '{{index .Config.Labels "org.opencontainers.image.version"}}'
        if ($version.Trim() -ne 'local') { throw "Image version mismatch: $service" }
    }
    $env:SOLUTIONBENCH_TEST_API_URL = "http://127.0.0.1:$apiPort"
    $env:SOLUTIONBENCH_TEST_WEB_URL = "http://127.0.0.1:$webPort"
    $env:SOLUTIONBENCH_TEST_API_TOKEN = $token
    $env:SOLUTIONBENCH_TEST_DATABASE_URL = "postgres://solutionbench:solutionbench-test-local@127.0.0.1:$postgresPort/solutionbench?sslmode=disable"
    $env:SOLUTIONBENCH_TEST_MINIO_ENDPOINT = "127.0.0.1:$minioPort"
    $env:SOLUTIONBENCH_TEST_MINIO_ACCESS_KEY = 'solutionbench'
    $env:SOLUTIONBENCH_TEST_MINIO_SECRET_KEY = 'solutionbench-test-local'
    Invoke-Compose $context @('stop','worker')
    & $go test -count=1 -v ./packages/core/store ./packages/core/artifact 2>&1 | Tee-Object -FilePath (Join-Path $work 'hardening-runtime-tests.log')
    if ($LASTEXITCODE -ne 0) { throw 'Real persistence checks failed' }
    Invoke-Compose $context @('start','worker')
    & $go test -count=1 -v ./tests/integration 2>&1 | Tee-Object -Append -FilePath (Join-Path $work 'hardening-runtime-tests.log')
    if ($LASTEXITCODE -ne 0) { throw 'Real runtime checks failed' }
    $backupDirectory = Join-Path $work "$project-backups"
    Invoke-Compose $context @('exec','-T','redis','redis-cli','SET','solutionbench:recovery-evidence','before-backup')
    & (Join-Path $PSScriptRoot 'backup.ps1') -OutputDirectory $backupDirectory -EnvFile $envFile -ProjectName $project | Out-Host
    $archive = (Get-ChildItem -LiteralPath $backupDirectory -Filter '*.zip' | Sort-Object LastWriteTime | Select-Object -Last 1).FullName
    Invoke-Compose $context @('exec','-T','postgres','psql','-U','solutionbench','-d','solutionbench','-c',"UPDATE datasets SET description='recovery mutation'")
    Invoke-Compose $context @('exec','-T','redis','redis-cli','SET','solutionbench:recovery-evidence','mutation')
    $env:SOLUTIONBENCH_TEST_RECOVERY_MUTATE = 'true'
    & $go test -count=1 -v ./tests/integration -run TestComposeRecoveryArtifacts 2>&1 | Tee-Object -Append -FilePath (Join-Path $work 'hardening-runtime-tests.log')
    Remove-Item Env:SOLUTIONBENCH_TEST_RECOVERY_MUTATE
    if ($LASTEXITCODE -ne 0) { throw 'Recovery mutation fixture failed' }
    & (Join-Path $PSScriptRoot 'restore.ps1') -BackupArchive $archive -Force -EnvFile $envFile -ProjectName $project | Out-Host
    Invoke-Compose $context @('up','-d','--no-build','--pull','never','--wait','--wait-timeout','180')
    $redisValue = & $context.Docker @($context.Arguments) exec -T redis redis-cli GET solutionbench:recovery-evidence
    if ($redisValue.Trim() -ne 'before-backup') { throw 'Redis recovery fixture differs' }
    & $go test -count=1 -v ./tests/integration -run TestComposeRecoveryArtifacts 2>&1 | Tee-Object -Append -FilePath (Join-Path $work 'hardening-runtime-tests.log')
    if ($LASTEXITCODE -ne 0) { throw 'Restored object hashes differ' }
    $offlineDirectory = Join-Path $work "$project-offline"
    & (Join-Path $PSScriptRoot 'offline.ps1') -OutputDirectory $offlineDirectory -EnvFile $envFile -ProjectName $project | Out-Host
    $imageArchive = Join-Path $offlineDirectory 'solutionbench-images.tar'
    & (Join-Path $PSScriptRoot 'upgrade.ps1') -ImageArchive $imageArchive -BackupDirectory $backupDirectory -EnvFile $envFile -ProjectName $project | Out-Host
    & (Join-Path $PSScriptRoot 'rollback.ps1') -BackupArchive $archive -PreviousImageArchive $imageArchive -EnvFile $envFile -ProjectName $project | Out-Host
    $headers = @{ Authorization = "Bearer $token" }
    $health = Invoke-RestMethod -Uri "$env:SOLUTIONBENCH_TEST_API_URL/api/v1/system/diagnostics" -Headers $headers
    $evidence = Get-DatabaseEvidence $context
    [ordered]@{ project=$project; health=$health.status; database=$evidence; backup_verified=$true; object_hashes_verified=$true; redis_recovery_verified=$true; offline_load_upgrade_rollback_verified=$true; image_set=@(& $context.Docker @($context.Arguments) config --images); completed_at=(Get-Date).ToUniversalTime().ToString('o') } | ConvertTo-Json -Depth 10 | Set-Content -Encoding utf8 (Join-Path $work 'hardening-compose-evidence.json')
} finally {
    & $context.Docker @($context.Arguments) logs --no-color --tail 200 > (Join-Path $work 'hardening-compose-services.log')
    if (-not $KeepRunning) { Invoke-Compose $context @('down','--volumes') }
    Remove-Item -LiteralPath $envFile -Force -ErrorAction SilentlyContinue
    Pop-Location
}
