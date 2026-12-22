# Installs the app silently, checks what a user would see, launches it, and
# uninstalls it. Intended for CI: it replaces any installed copy.
param([Parameter(Mandatory)][string]$Installer)
$ErrorActionPreference = 'Stop'
Write-Host ("Installer size: {0:N0} MB" -f ((Get-Item $Installer).Length / 1MB))
$timer = [Diagnostics.Stopwatch]::StartNew()
$setup = Start-Process -FilePath (Resolve-Path $Installer) -ArgumentList '/S' -PassThru -Wait
if ($setup.ExitCode -ne 0) { throw "Installer exited with $($setup.ExitCode)." }
Write-Host ("Installed in {0:N1} s" -f $timer.Elapsed.TotalSeconds)

$shell = New-Object -ComObject WScript.Shell
$targets = foreach ($folder in 'Programs', 'Desktop') {
  $link = Join-Path ([Environment]::GetFolderPath($folder)) 'Hanzi Lens.lnk'
  if (-not (Test-Path $link)) { throw "Missing shortcut: $link" }
  $shell.CreateShortcut($link).TargetPath
}
$executable = $targets[0]
if ($targets[1] -ne $executable) { throw 'Shortcuts open different programs.' }
$product = (Get-Item $executable).VersionInfo.ProductName
if ($product -ne 'Hanzi Lens') { throw "Executable is branded as '$product'." }

& "$PSScriptRoot/measure-launch.ps1" -Executable $executable

$entry = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*' | Where-Object { $_.PSObject.Properties['DisplayName'] -and $_.DisplayName -eq 'Hanzi Lens' }
if (-not $entry) { throw 'The app is missing from Installed apps.' }
$uninstaller = Get-ChildItem (Split-Path $executable) -Filter 'Uninstall*.exe' | Select-Object -First 1
Start-Process -FilePath $uninstaller.FullName -ArgumentList '/S', '/currentuser' -Wait
# The uninstaller continues from a temporary copy of itself.
for ($i = 0; (Test-Path $executable) -and $i -lt 60; $i++) { Start-Sleep -Milliseconds 500 }
if (Test-Path $executable) { throw 'Uninstall left the app behind.' }
Write-Host 'Uninstalled cleanly.'
