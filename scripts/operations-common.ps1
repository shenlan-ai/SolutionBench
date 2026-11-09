$ErrorActionPreference = 'Stop'

function Resolve-SolutionBenchTool([string]$Name, [string]$CanonicalPath) {
    if (Test-Path -LiteralPath $CanonicalPath) { return $CanonicalPath }
    return (Get-Command $Name -ErrorAction Stop).Source
}

function New-OperationsContext([string]$EnvFile, [string]$ProjectName) {
    $repository = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
    if (-not $EnvFile) {
        $EnvFile = Join-Path $repository 'infra/.env'
        if (-not (Test-Path -LiteralPath $EnvFile)) { $EnvFile = Join-Path $repository 'infra/.env.example' }
    }
    $docker = Resolve-SolutionBenchTool docker 'D:\Devtools\DockerCLI\docker.exe'
    $arguments = @('compose', '-p', $ProjectName, '-f', (Join-Path $repository 'infra/compose.yaml'), '--env-file', [IO.Path]::GetFullPath($EnvFile))
    $raw = & $docker @arguments config --format json
    if ($LASTEXITCODE -ne 0) { throw 'Cannot resolve deployment configuration' }
    $config = $raw | ConvertFrom-Json
    return @{ Docker = $docker; Arguments = $arguments; Config = $config; Repository = $repository }
}

function Invoke-Compose($Context, [string[]]$Arguments) {
    & $Context.Docker @($Context.Arguments) @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Compose operation failed: $($Arguments[0])" }
}

function Copy-VolumeArchive($Context, [string]$Service, [string]$Archive, [switch]$Restore) {
    $container = (& $Context.Docker @($Context.Arguments) ps -aq $Service).Trim()
    if (-not $container) { throw "Missing volume container: $Service" }
    $helper = "solutionbench-volume-$([guid]::NewGuid().ToString('N'))"
    try {
        if ($Restore) {
            & $Context.Docker create --name $helper --network none --volumes-from "${container}:rw" redis:7-alpine sh -c 'find /data -mindepth 1 -maxdepth 1 -exec rm -rf -- {} + && tar -xf /tmp/snapshot.tar -C /data' | Out-Null
            if ($LASTEXITCODE -ne 0) { throw 'Cannot create restore helper' }
            & $Context.Docker cp $Archive "${helper}:/tmp/snapshot.tar"
        } else {
            & $Context.Docker create --name $helper --network none --volumes-from "${container}:ro" redis:7-alpine tar -cf /tmp/snapshot.tar -C /data . | Out-Null
        }
        if ($LASTEXITCODE -ne 0) { throw 'Cannot prepare volume snapshot' }
        & $Context.Docker start -a $helper
        if ($LASTEXITCODE -ne 0) { throw 'Volume snapshot failed' }
        if (-not $Restore) {
            & $Context.Docker cp "${helper}:/tmp/snapshot.tar" $Archive
            if ($LASTEXITCODE -ne 0) { throw 'Cannot copy volume snapshot' }
        }
    } finally {
        & $Context.Docker rm -f $helper 2>$null | Out-Null
    }
}

function Get-DatabaseEvidence($Context) {
    $user = $Context.Config.services.postgres.environment.POSTGRES_USER
    $database = $Context.Config.services.postgres.environment.POSTGRES_DB
    $sql = "SELECT json_build_object('migration_version',(SELECT version FROM schema_migrations),'dirty',(SELECT dirty FROM schema_migrations),'runs',(SELECT count(*) FROM runs),'cases',(SELECT count(*) FROM cases),'artifacts',(SELECT count(*) FROM artifacts),'results',(SELECT count(*) FROM case_results),'dataset_hash',(SELECT md5(string_agg(to_jsonb(d)::text,',' ORDER BY id)) FROM datasets d),'artifact_hash',(SELECT md5(string_agg(to_jsonb(a)::text,',' ORDER BY id)) FROM artifacts a))::text;"
    $value = & $Context.Docker @($Context.Arguments) exec -T postgres psql -U $user -d $database -tA -c $sql
    if ($LASTEXITCODE -ne 0) { throw 'Cannot read database evidence' }
    return $value | ConvertFrom-Json
}
