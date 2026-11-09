[CmdletBinding()]
param(
    [switch]$SkipBuild,
    [switch]$KeepRunning
)

$ErrorActionPreference = "Stop"
$repositoryRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
Push-Location $repositoryRoot
try {
    $compose = @(
        "compose",
        "-f", "infra/compose.yaml",
        "--env-file", "infra/.env.example"
    )
    $upArguments = $compose + @("up", "-d")
    if (-not $SkipBuild) {
        $upArguments += "--build"
    }
    & docker @upArguments
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to start SolutionBench"
    }

    $deadline = (Get-Date).AddMinutes(5)
    do {
        try {
            $health = Invoke-RestMethod -Uri "http://127.0.0.1:8080/healthz" -TimeoutSec 3
            if ($health.status -eq "ok") {
                break
            }
        }
        catch {
            Start-Sleep -Seconds 2
        }
    } while ((Get-Date) -lt $deadline)
    if ($null -eq $health -or $health.status -ne "ok") {
        throw "SolutionBench did not become healthy. Run scripts/diagnose.ps1 for details."
    }

    $env:SOLUTIONBENCH_API_URL = "http://127.0.0.1:8080"
    $taskPath = "examples/selection-demo/task.json"
    & go run ./packages/cli/cmd/solutionbench task apply --file $taskPath --json 2>$null | Out-Null

    $version = & go run ./packages/cli/cmd/solutionbench dataset import examples/selection-demo/dataset.csv `
        --format csv `
        --id-field case_id `
        --label-field answer `
        --yes `
        --json | ConvertFrom-Json
    if (-not $version.id) {
        throw "Failed to create the demo DatasetVersion"
    }

    $solution = & go run ./packages/cli/cmd/solutionbench solution apply `
        --file examples/selection-demo/solution-http.yaml `
        --json | ConvertFrom-Json
    if (-not $solution.id) {
        throw "Failed to create the demo Solution"
    }

    $plan = Get-Content -Raw examples/selection-demo/plan.json | ConvertFrom-Json
    $plan.dataset_version_id = $version.id
    $plan.candidate_solution_ids = @($solution.id)
    $temporaryPlan = Join-Path ([System.IO.Path]::GetTempPath()) ("solutionbench-demo-plan-" + [guid]::NewGuid() + ".json")
    try {
        $plan | ConvertTo-Json -Depth 20 | Set-Content -Encoding utf8 $temporaryPlan
        $createdPlan = & go run ./packages/cli/cmd/solutionbench plan apply --file $temporaryPlan --json | ConvertFrom-Json
        if (-not $createdPlan.id) {
            throw "Failed to create the demo Benchmark Plan"
        }

        $execution = & go run ./packages/cli/cmd/solutionbench plan execute --json $createdPlan.id | ConvertFrom-Json
        if (-not $execution.id) {
            throw "Failed to execute the demo Benchmark Plan"
        }
        Write-Host "Demo Plan:   $($createdPlan.id)"
        Write-Host "Execution:   $($execution.id)"
        Write-Host "Decision:    solutionbench plan decision $($createdPlan.id)"
    }
    finally {
        Remove-Item -LiteralPath $temporaryPlan -Force -ErrorAction SilentlyContinue
    }

    Write-Host ""
    Write-Host "SolutionBench demo is ready."
    Write-Host "Web:      http://127.0.0.1:5173"
    Write-Host "API:      http://127.0.0.1:8080"
    Write-Host "OpenAPI:  http://127.0.0.1:8080/openapi.yaml"
    Write-Host ""
    Write-Host "Run scripts/diagnose.ps1 for dependency status."
}
finally {
    if (-not $KeepRunning) {
        Write-Host "Services remain running for interactive use. Stop them with:"
        Write-Host "docker compose -f infra/compose.yaml --env-file infra/.env.example down"
    }
    Pop-Location
}
