[CmdletBinding()]
param(
    [string]$APIURL = "http://127.0.0.1:8080"
)

$ErrorActionPreference = "Stop"
try {
    $result = Invoke-RestMethod -Uri "$APIURL/api/v1/system/diagnostics" -Headers $(if ($env:SOLUTIONBENCH_API_TOKEN) { @{Authorization="Bearer $env:SOLUTIONBENCH_API_TOKEN"} } else { @{} }) -TimeoutSec 10
    $result | ConvertTo-Json -Depth 10
    if ($result.status -ne "ok") {
        exit 1
    }
}
catch {
    Write-Error "Diagnostics request failed: $($_.Exception.Message)"
    exit 1
}
