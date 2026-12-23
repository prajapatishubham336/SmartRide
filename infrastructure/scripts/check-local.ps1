param(
    [string]$FrontendUrl = "http://localhost:3000",
    [string]$BackendUrl = "http://127.0.0.1:8000/"
)

$ErrorActionPreference = "Continue"

function Test-Endpoint([string]$Name, [string]$Url) {
    try {
        $response = Invoke-WebRequest -Uri $Url -Method Get -TimeoutSec 8
        Write-Host "[OK] $Name ($($response.StatusCode)) $Url" -ForegroundColor Green
    }
    catch {
        Write-Host "[FAIL] $Name $Url - $($_.Exception.Message)" -ForegroundColor Red
    }
}

Test-Endpoint "Frontend" $FrontendUrl
Test-Endpoint "Backend root" $BackendUrl
