$root = 'C:\Users\hp\tansuo\guide-freshness'
Set-Location $root
$log = Join-Path $env:TEMP 'opencode\preview.log'

while ($true) {
  $listener = Get-NetTCPConnection -LocalPort 5175 -State Listen -ErrorAction SilentlyContinue
  if (-not $listener) {
    npm run preview -- --host 127.0.0.1 --port 5175 *>> $log
  }
  Start-Sleep -Seconds 5
}
