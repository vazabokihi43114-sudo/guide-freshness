$root = 'C:\Users\hp\tansuo\guide-freshness'
Set-Location $root

while ($true) {
  $preview = Get-NetTCPConnection -LocalPort 5175 -State Listen -ErrorAction SilentlyContinue
  if (-not $preview) {
    Start-Process -FilePath 'npm.cmd' -ArgumentList 'run','preview','--','--host','127.0.0.1','--port','5175' -WorkingDirectory $root -WindowStyle Hidden
  }

  try {
    Invoke-RestMethod 'http://127.0.0.1:4040/api/tunnels' -TimeoutSec 3 | Out-Null
  } catch {
    Start-Process -FilePath 'ngrok.exe' -ArgumentList 'http','5175','--log=stdout' -WindowStyle Hidden
  }

  Start-Sleep -Seconds 10
}
