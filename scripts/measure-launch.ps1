# Times how long the app takes to show its Settings window, then closes it.
param([Parameter(Mandatory)][string]$Executable, [int]$Runs = 3, [int]$TimeoutSeconds = 60)
$ErrorActionPreference = 'Stop'
$running = { Get-Process | Where-Object { $_.ProcessName -like 'Hanzi Lens*' } }
if (& $running) { throw 'Quit Hanzi Lens before measuring.' }
for ($run = 1; $run -le $Runs; $run++) {
  $timer = [Diagnostics.Stopwatch]::StartNew()
  Start-Process -FilePath $Executable
  while (-not (& $running | Where-Object { $_.MainWindowTitle -like 'Hanzi Lens*' })) {
    if ($timer.Elapsed.TotalSeconds -gt $TimeoutSeconds) { throw "No window after $TimeoutSeconds seconds." }
    Start-Sleep -Milliseconds 50
  }
  Write-Host ("Launch {0}: window after {1:N1} s" -f $run, $timer.Elapsed.TotalSeconds)
  & $running | Stop-Process -Force -ErrorAction SilentlyContinue
  while (& $running) { Start-Sleep -Milliseconds 100 }
}
