[CmdletBinding()]
param([Parameter(Mandatory)][string]$BackupArchive,[Parameter(Mandatory)][string]$PreviousImageArchive,[string]$EnvFile,[string]$ProjectName='solutionbench')
. (Join-Path $PSScriptRoot 'operations-common.ps1')
& (Join-Path $PSScriptRoot 'offline.ps1') -Mode load -OutputDirectory (Split-Path -Parent $PreviousImageArchive) -ImageArchive $PreviousImageArchive -EnvFile $EnvFile -ProjectName $ProjectName
& (Join-Path $PSScriptRoot 'restore.ps1') -BackupArchive $BackupArchive -Force -EnvFile $EnvFile -ProjectName $ProjectName
$context = New-OperationsContext $EnvFile $ProjectName
Invoke-Compose $context @('up','-d','--no-build','--pull','never','--wait','--wait-timeout','180')
