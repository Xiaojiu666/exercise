$ErrorActionPreference = "SilentlyContinue"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $root

$port = 8787
$node = "D:\SoftWare\Node.js\node.exe"
if (-not (Test-Path -LiteralPath $node)) {
    $node = (Get-Command node.exe -ErrorAction SilentlyContinue).Source
}
if (-not $node -or -not (Test-Path -LiteralPath $node)) {
    exit 1
}

$watchLog = Join-Path $root "server-watchdog.log"
$stdout = Join-Path $root "server.log"
$stderr = Join-Path $root "server.err.log"
$pidFile = Join-Path $root "server-watchdog.pid"

function Write-WatchLog {
    param([string]$Message)
    $line = "[" + (Get-Date -Format "yyyy-MM-dd HH:mm:ss") + "] " + $Message
    Add-Content -LiteralPath $watchLog -Value $line -Encoding utf8
}

function Test-SitePort {
    param([int]$Port)
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $result = $client.BeginConnect("127.0.0.1", $Port, $null, $null)
        if (-not $result.AsyncWaitHandle.WaitOne(500)) { return $false }
        $client.EndConnect($result)
        return $true
    } catch {
        return $false
    } finally {
        $client.Close()
    }
}

# Only one watchdog per Windows session.
$mutex = New-Object System.Threading.Mutex($false, "Local\Lean45SiteServer")
$locked = $false
try {
    $locked = $mutex.WaitOne(0)
} catch [System.Threading.AbandonedMutexException] {
    $locked = $true
}
if (-not $locked) {
    Write-WatchLog "Another watchdog is already running; exiting."
    exit 0
}

$PID | Set-Content -LiteralPath $pidFile -Encoding ascii
Write-WatchLog "Watchdog started. Node: $node"
$wasListening = $false

try {
    while ($true) {
        if (Test-SitePort -Port $port) {
            if (-not $wasListening) {
                Write-WatchLog "Port $port is already serving; watchdog is standing by."
            }
            $wasListening = $true
            Start-Sleep -Seconds 5
            continue
        }

        $wasListening = $false
        Write-WatchLog "Starting LEAN 45 server on port $port."
        $nodeArgs = @("server.mjs")
        $process = Start-Process -FilePath $node -ArgumentList $nodeArgs -WorkingDirectory $root `
            -WindowStyle Hidden -PassThru -RedirectStandardOutput $stdout -RedirectStandardError $stderr

        if (-not $process) {
            Write-WatchLog "Start-Process failed; retrying in 5 seconds."
            Start-Sleep -Seconds 5
            continue
        }

        $process.Id | Set-Content -LiteralPath (Join-Path $root "server.pid") -Encoding ascii
        Wait-Process -Id $process.Id -ErrorAction SilentlyContinue
        Remove-Item -LiteralPath (Join-Path $root "server.pid") -Force -ErrorAction SilentlyContinue
        Write-WatchLog "Server process exited; restarting in 3 seconds."
        Start-Sleep -Seconds 3
    }
} finally {
    Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
    $mutex.ReleaseMutex()
    $mutex.Dispose()
}
