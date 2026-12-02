param(
    [switch]$Postgres
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $root "backend"
$frontendDir = Join-Path $root "frontend"
$jdk25 = "C:\Program Files\Java\jdk-25"

$javaCmd = if (Test-Path $jdk25) {
    "`$env:JAVA_HOME = '$jdk25'; "
} else {
    ""
}

$profileArg = if ($Postgres) { "" } else { ' "-Dspring-boot.run.profiles=dev"' }

Write-Host "Démarrage du Backend Helpdesk Pro (port 8083)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendDir'; $javaCmd.\mvnw.cmd spring-boot:run$profileArg"

Write-Host "Démarrage du Frontend Helpdesk Pro (port 5175)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendDir'; npm run dev"

Write-Host ""
Write-Host "Helpdesk Pro est en cours de lancement :" -ForegroundColor Green
Write-Host "  Frontend : http://localhost:5175"
Write-Host "  API      : http://localhost:8083"
Write-Host "  Swagger  : http://localhost:8083/swagger-ui.html"
