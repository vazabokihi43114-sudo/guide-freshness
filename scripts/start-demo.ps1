$root = 'C:\Users\hp\tansuo\guide-freshness'
Set-Location $root
$logDir = Join-Path $env:TEMP 'opencode'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$log = Join-Path $logDir 'demo-autostart.log'
$node = 'C:\Program Files\nodejs\node.exe'
$ngrok = 'C:\Users\hp\AppData\Local\Microsoft\WindowsApps\ngrok.exe'
$publicUrl = 'https://espresso-monday-resize.ngrok-free.dev'

$mutex = New-Object System.Threading.Mutex($false, 'Local\GuideFreshDemo')
if (-not $mutex.WaitOne(0)) {
  exit
}

function Write-DemoLog([string]$message) {
  $line = "$(Get-Date -Format o) $message"
  Add-Content -Path $log -Value $line -ErrorAction SilentlyContinue
}

# Keep Windows from sleeping while the supervisor is running (lid close still sleeps).
try {
  Add-Type -TypeDefinition @'
using System.Runtime.InteropServices;
public static class GuideFreshPower {
  [DllImport("kernel32.dll", SetLastError = true)]
  public static extern uint SetThreadExecutionState(uint esFlags);
}
'@ -ErrorAction SilentlyContinue
  [GuideFreshPower]::SetThreadExecutionState(0x80000001) | Out-Null
} catch {
}

function Test-LocalHealth {
  try {
    $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:5175/api/zhihu/health' -TimeoutSec 5
    return ($r.StatusCode -eq 200 -and $r.Content -match '"ok"\s*:\s*true')
  } catch {
    return $false
  }
}

function Test-PublicHealth {
  try {
    $r = Invoke-WebRequest -UseBasicParsing -Uri "$publicUrl/api/zhihu/health" -Headers @{'ngrok-skip-browser-warning'='true'} -TimeoutSec 8
    return ($r.StatusCode -eq 200 -and $r.Content -match '"ok"\s*:\s*true')
  } catch {
    return $false
  }
}

function Stop-Preview {
  try {
    Get-NetTCPConnection -LocalPort 5175 -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
      Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
    }
  } catch {
  }
  try {
    Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" | Where-Object {
      $_.CommandLine -match 'vite' -and $_.CommandLine -match 'preview' -and $_.CommandLine -match '5175'
    } | ForEach-Object {
      Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
    }
  } catch {
  }
}

function Start-Preview {
  Stop-Preview
  Start-Sleep -Milliseconds 800
  Write-DemoLog 'starting vite preview on 5175'
  Start-Process -FilePath $node `
    -ArgumentList 'node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','5175','--strictPort' `
    -WorkingDirectory $root -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $logDir 'demo-preview.out.log') `
    -RedirectStandardError (Join-Path $logDir 'demo-preview.err.log') | Out-Null
}

function Stop-Ngrok {
  Get-Process ngrok -ErrorAction SilentlyContinue | ForEach-Object {
    Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
  }
  for ($i = 0; $i -lt 10; $i++) {
    if (@(Get-Process ngrok -ErrorAction SilentlyContinue).Count -eq 0) { break }
    Start-Sleep -Milliseconds 500
  }
}

function Start-Ngrok {
  Stop-Ngrok
  # give ngrok's endpoint session a moment to release before reconnecting with the same reserved URL
  Start-Sleep -Seconds 2
  Write-DemoLog 'starting ngrok tunnel'
  Start-Process -FilePath $ngrok -ArgumentList "http 5175 --url=$publicUrl --log=stdout" -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $logDir 'demo-ngrok.out.log') `
    -RedirectStandardError (Join-Path $logDir 'demo-ngrok.err.log') | Out-Null
}

Write-DemoLog 'supervisor started'
$lastPreviewStart = [datetime]::MinValue
$lastNgrokStart = [datetime]::MinValue
$firstPublicFail = $null

while ($true) {
  $localOk = Test-LocalHealth
  if (-not $localOk) {
    $listening = Get-NetTCPConnection -LocalPort 5175 -State Listen -ErrorAction SilentlyContinue
    $sincePreview = ((Get-Date) - $lastPreviewStart).TotalSeconds
    if (-not $listening -or $sincePreview -gt 10) {
      $lastPreviewStart = Get-Date
      Write-DemoLog 'local health failed; restarting preview'
      Start-Preview
      for ($i = 0; $i -lt 8; $i++) {
        Start-Sleep -Seconds 1
        if (Test-LocalHealth) {
          $localOk = $true
          break
        }
      }
      Write-DemoLog "preview health after restart: $localOk"
    }
  }

  if ($localOk) {
    $publicOk = Test-PublicHealth
    $ngrokCount = @(Get-Process ngrok -ErrorAction SilentlyContinue).Count
    $sinceNgrok = ((Get-Date) - $lastNgrokStart).TotalSeconds
    if ($publicOk) {
      $firstPublicFail = $null
    } elseif (-not $firstPublicFail) {
      $firstPublicFail = Get-Date
    }

    if ($ngrokCount -gt 1) {
      $lastNgrokStart = Get-Date
      $firstPublicFail = $null
      Write-DemoLog "found $ngrokCount ngrok processes; restarting cleanly"
      Start-Ngrok
    } elseif ($ngrokCount -eq 0 -and $sinceNgrok -gt 12) {
      $lastNgrokStart = Get-Date
      $firstPublicFail = $null
      Write-DemoLog 'ngrok process missing; starting ngrok'
      Start-Ngrok
    } elseif (-not $publicOk -and $firstPublicFail -and ((Get-Date) - $firstPublicFail).TotalSeconds -gt 30 -and $sinceNgrok -gt 16) {
      $lastNgrokStart = Get-Date
      $firstPublicFail = $null
      Write-DemoLog 'public health failed for 30s; restarting ngrok'
      Start-Ngrok
    }
  }

  Start-Sleep -Seconds 4
}
