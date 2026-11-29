$ErrorActionPreference = "SilentlyContinue"

$port = 8787
try {
    $response = Invoke-WebRequest -Uri "http://127.0.0.1:$port/health" -UseBasicParsing -TimeoutSec 3
    $data = $response.Content | ConvertFrom-Json
    Write-Output "状态：运行中"
    Write-Output ("地址：http://127.0.0.1:" + $port + "/")
    Write-Output ("已运行：" + $data.uptimeSeconds + " 秒")
    $localStart = ([datetime]$data.startedAt).ToLocalTime().ToString("yyyy-MM-dd HH:mm:ss")
    Write-Output ("启动时间：" + $localStart)
} catch {
    Write-Output "状态：未运行"
    Write-Output "可在本目录双击 start-lean45.vbs 手动启动。"
    exit 1
}
