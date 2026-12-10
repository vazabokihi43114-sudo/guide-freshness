$root = 'C:\Users\hp\tansuo\guide-freshness'
Set-Location $root
$log = Join-Path $env:TEMP 'opencode\demo-autostart.log'
$npm = 'C:\Program Files\nodejs\npm.cmd'
$ngrok = 'C:\Users\hp\AppData\Local\Microsoft\WindowsApps\ngrok.exe'

$mutex = New-Object System.Threading.Mutex($false, 'Local\GuideFreshDemo')
if (-not $mutex.WaitOne(0)) {
  exit
}

function Write-DemoLog([string]$message) {
  $line = "$(Get-Date -Format o) $message"
  Add-Content -Path $log -Value $line -ErrorAction SilentlyContinue
}

Write-DemoLog 'autostart loop started'
$lastPreviewStart = [datetime]::MinValue
$lastNgrokStart = [datetime]::MinValue

while ($true) {
  $preview = Get-NetTCPConnection -LocalPort 5175 -State Listen -ErrorAction SilentlyContinue
  if (-not $preview -and ((Get-Date) - $lastPreviewStart).TotalSeconds -gt 30) {
    $lastPreviewStart = Get-Date
    Write-DemoLog 'preview not running; starting'
    Start-Process -FilePath $npm `
      -ArgumentList 'run','preview','--','--host','127.0.0.1','--port','5175' `
      -WorkingDirectory $root -WindowStyle Hidden
  }

  $ngrokRunning = $false
  try {
    Invoke-RestMethod 'http://127.0.0.1:4040/api/tunnels' -TimeoutSec 3 | Out-Null
    $ngrokRunning = $true
  } catch {
    $ngrokRunning = $false
  }

  if (-not $ngrokRunning -and ((Get-Date) - $lastNgrokStart).TotalSeconds -gt 20) {
    $lastNgrokStart = Get-Date
    Write-DemoLog 'ngrok not running; starting'
    Start-Process -FilePath $ngrok -ArgumentList 'http','5175','--log=stdout' -WindowStyle Hidden
  }

  Start-Sleep -Seconds 10
}
