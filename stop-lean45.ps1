$ErrorActionPreference = "SilentlyContinue"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$watchPidFile = Join-Path $root "server-watchdog.pid"
$serverPidFile = Join-Path $root "server.pid"

if (Test-Path -LiteralPath $watchPidFile) {
    $watchPid = [int](Get-Content -LiteralPath $watchPidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
    if ($watchPid) {
        $watchProcess = Get-CimInstance Win32_Process -Filter "ProcessId=$watchPid" -ErrorAction SilentlyContinue
        if ($watchProcess -and $watchProcess.CommandLine -like "*start-lean45.ps1*") {
            Stop-Process -Id $watchPid -Force -ErrorAction SilentlyContinue
        }
    }
}

Start-Sleep -Milliseconds 400

if (Test-Path -LiteralPath $serverPidFile) {
    $serverPid = [int](Get-Content -LiteralPath $serverPidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
    if ($serverPid) {
        $serverProcess = Get-CimInstance Win32_Process -Filter "ProcessId=$serverPid" -ErrorAction SilentlyContinue
        if ($serverProcess -and $serverProcess.CommandLine -like "*server.mjs*") {
            Stop-Process -Id $serverPid -Force -ErrorAction SilentlyContinue
        }
    }
}

Get-CimInstance Win32_Process -Filter "Name='node.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -like ("*" + [WildcardPattern]::Escape((Join-Path $root "server.mjs")) + "*") } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

Remove-Item -LiteralPath $watchPidFile -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath $serverPidFile -Force -ErrorAction SilentlyContinue

Write-Output "LEAN 45 服务已停止。"
