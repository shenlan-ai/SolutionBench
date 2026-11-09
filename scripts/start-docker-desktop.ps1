[CmdletBinding()]
param(
    [string]$LocalDataRoot = (Join-Path $env:SystemDrive 'Docker\desktop-local'),
    [string]$DesktopExecutable
)

$ErrorActionPreference = 'Stop'
if ([System.Environment]::OSVersion.Platform -ne [System.PlatformID]::Win32NT) {
    throw 'This helper only supports Docker Desktop on Windows.'
}

if (-not $DesktopExecutable) {
    $DesktopExecutable = @(
        'D:\Devtools\DockerDesktop\Docker Desktop.exe',
        (Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe')
    ) | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
}
if (-not $DesktopExecutable -or -not (Test-Path -LiteralPath $DesktopExecutable -PathType Leaf)) {
    throw 'Docker Desktop executable was not found. Specify -DesktopExecutable.'
}
if (Get-Process 'com.docker.backend' -ErrorAction SilentlyContinue) {
    Write-Host 'Docker Desktop is already running; reusing the existing instance.'
    return
}

$settingsPath = Join-Path $env:APPDATA 'Docker\settings-store.json'
if (-not (Test-Path -LiteralPath $settingsPath -PathType Leaf)) {
    throw 'Existing Docker Desktop settings are required. Complete normal installation first.'
}
$settings = Get-Content -LiteralPath $settingsPath -Raw | ConvertFrom-Json
if (-not $settings.WslEngineEnabled -or -not $settings.CustomWslDistroDir -or
    -not [System.IO.Path]::IsPathRooted($settings.CustomWslDistroDir) -or
    -not (Test-Path -LiteralPath $settings.CustomWslDistroDir -PathType Container)) {
    throw 'An existing WSL engine with an explicit persistent disk directory is required. Check Docker storage settings first.'
}

$localRootPath = [System.IO.Path]::GetFullPath($LocalDataRoot)
if ($localRootPath -eq [System.IO.Path]::GetPathRoot($localRootPath)) {
    throw 'LocalDataRoot must be a dedicated directory, not a drive root.'
}
New-Item -ItemType Directory -Force -Path $localRootPath | Out-Null

$startInfo = New-Object System.Diagnostics.ProcessStartInfo
$startInfo.FileName = $DesktopExecutable
$startInfo.WorkingDirectory = Split-Path -Parent $DesktopExecutable
$startInfo.UseShellExecute = $false
$startInfo.CreateNoWindow = $true
$startInfo.WindowStyle = [System.Diagnostics.ProcessWindowStyle]::Hidden
# Keep APPDATA and disk settings; redirect only this process and its children.
$startInfo.EnvironmentVariables['LOCALAPPDATA'] = $localRootPath
[System.Diagnostics.Process]::Start($startInfo) | Out-Null
Write-Host "Docker Desktop started with local runtime directory: $localRootPath"
Write-Host 'Wait for docker info to succeed before starting Compose services.'
