[CmdletBinding()]
param([Parameter(Mandatory)][string]$ImageArchive,[Parameter(Mandatory)][string]$BackupDirectory,[string]$EnvFile,[string]$ProjectName='solutionbench')
. (Join-Path $PSScriptRoot 'operations-common.ps1')
$context = New-OperationsContext $EnvFile $ProjectName
& (Join-Path $PSScriptRoot 'backup.ps1') -OutputDirectory $BackupDirectory -EnvFile $EnvFile -ProjectName $ProjectName
& (Join-Path $PSScriptRoot 'offline.ps1') -Mode load -OutputDirectory (Split-Path -Parent $ImageArchive) -ImageArchive $ImageArchive -EnvFile $EnvFile -ProjectName $ProjectName
Invoke-Compose $context @('up','-d','--no-build','--pull','never','--wait','--wait-timeout','180')
$evidence = Get-DatabaseEvidence $context
if ($evidence.dirty) { throw 'Upgrade left a dirty migration' }
Write-Output 'Offline upgrade is healthy; image set and migration state verified.'
