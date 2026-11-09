$ErrorActionPreference = "Stop"

function Resolve-ProjectTool {
    param(
        [Parameter(Mandatory = $true)][string]$Name,
        [Parameter(Mandatory = $true)][string]$WindowsPath
    )
    if (Test-Path -LiteralPath $WindowsPath) {
        return $WindowsPath
    }
    $command = Get-Command $Name -ErrorAction SilentlyContinue
    if ($null -eq $command) {
        throw "Required tool not found: $Name"
    }
    return $command.Source
}

$go = Resolve-ProjectTool -Name "go" -WindowsPath "D:\Devtools\go\bin\go.exe"
$gofmt = Resolve-ProjectTool -Name "gofmt" -WindowsPath "D:\Devtools\go\bin\gofmt.exe"
$uv = Resolve-ProjectTool -Name "uv" -WindowsPath "D:\Devtools\uv\uv.exe"
$repositoryRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")
Push-Location $repositoryRoot
try {
    & $go run `
        github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen@v2.4.1 `
        -config packages/contracts/oapi-codegen.yaml `
        packages/contracts/openapi.yaml
    if ($LASTEXITCODE -ne 0) {
        throw "Go OpenAPI generation failed"
    }

    & $uv tool run `
        --from openapi-python-client==0.29.1 `
        openapi-python-client generate `
        --path packages/contracts/openapi.yaml `
        --output-path packages/sdk-python/src/solutionbench/_generated `
        --meta none `
        --overwrite
    if ($LASTEXITCODE -ne 0) {
        throw "Python OpenAPI generation failed"
    }

    & $uv run `
        --with grpcio-tools==1.76.0 `
        python -m grpc_tools.protoc `
        -I packages/contracts/proto `
        --python_out runners/code/src/solutionbench_runner/generated `
        --grpc_python_out runners/code/src/solutionbench_runner/generated `
        runner/v1/runner.proto
    if ($LASTEXITCODE -ne 0) {
        throw "Python runner protocol generation failed"
    }
    $grpcFile = Join-Path $repositoryRoot "runners/code/src/solutionbench_runner/generated/runner/v1/runner_pb2_grpc.py"
    $grpcContent = Get-Content -Raw $grpcFile
    $grpcContent = $grpcContent.Replace(
        "from runner.v1 import runner_pb2 as runner_dot_v1_dot_runner__pb2",
        "from solutionbench_runner.generated.runner.v1 import runner_pb2 as runner_dot_v1_dot_runner__pb2"
    )
    Set-Content -NoNewline -Encoding utf8 $grpcFile $grpcContent

    $pnpm = Resolve-ProjectTool -Name "pnpm" -WindowsPath "D:\Devtools\pnpm\pnpm.cmd"
    Push-Location (Join-Path $repositoryRoot "apps/web")
    try {
        & $pnpm exec openapi-typescript ../../packages/contracts/openapi.yaml -o src/generated/contracts.ts
        if ($LASTEXITCODE -ne 0) { throw "Web OpenAPI generation failed" }
    } finally { Pop-Location }
    & $gofmt -w packages/sdk-go/generated/client.gen.go
}
finally {
    Pop-Location
}
