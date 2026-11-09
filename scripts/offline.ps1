[CmdletBinding()]
param([Parameter(Mandatory)][string]$OutputDirectory, [ValidateSet('save','load')][string]$Mode='save', [string]$ImageArchive, [string]$EnvFile, [string]$ProjectName='solutionbench')
. (Join-Path $PSScriptRoot 'operations-common.ps1')
$context = New-OperationsContext $EnvFile $ProjectName
$output = [IO.Path]::GetFullPath($OutputDirectory)
New-Item -ItemType Directory -Force -Path $output | Out-Null
$archive = if ($ImageArchive) { [IO.Path]::GetFullPath($ImageArchive) } else { Join-Path $output 'solutionbench-images.tar' }
$hashFile = "$archive.sha256"
$manifestFile = "$archive.json"
$images = @(& $context.Docker @($context.Arguments) config --images | Sort-Object -Unique)
if ($Mode -eq 'save') {
    & $context.Docker save -o $archive @images
    if ($LASTEXITCODE -ne 0) { throw 'Complete image export failed' }
    (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() | Set-Content -Encoding ascii $hashFile
    @{ api_version='solutionbench/offline/v2'; images=$images } | ConvertTo-Json | Set-Content -Encoding utf8 $manifestFile
    Write-Output $archive
} else {
    if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() -ne (Get-Content -LiteralPath $hashFile -Raw).Trim()) { throw 'Offline archive checksum mismatch' }
    $manifest = Get-Content -LiteralPath $manifestFile -Raw | ConvertFrom-Json
    if ($manifest.api_version -ne 'solutionbench/offline/v2' -or @(Compare-Object $images @($manifest.images)).Count) { throw 'Offline image set differs from selected deployment' }
    & $context.Docker load -i $archive
    if ($LASTEXITCODE -ne 0) { throw 'Offline image load failed' }
    foreach ($image in $images) { & $context.Docker image inspect $image --format '{{.Id}}' | Out-Null; if ($LASTEXITCODE -ne 0) { throw "Missing image: $image" } }
}
