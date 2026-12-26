# Starts AI Service (port 8000), Backend API (port 5001), and Frontend Vite (port 5173) together.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "=== MiuLearn Full-Stack Launcher ===" -ForegroundColor Cyan

# Ensure .env files exist from .env.example
foreach ($svc in @("ai-service", "backend", "frontend")) {
  $envFile = Join-Path $root "$svc\.env"
  $exampleFile = Join-Path $root "$svc\.env.example"
  if (-not (Test-Path $envFile) -and (Test-Path $exampleFile)) {
    Copy-Item $exampleFile $envFile
    Write-Host "Created $svc\.env from .env.example" -ForegroundColor Yellow
  }
}

$aiDir = Join-Path $root "ai-service"
$beDir = Join-Path $root "backend"
$feDir = Join-Path $root "frontend"

$pythonCmd = if (Test-Path (Join-Path $aiDir ".venv\Scripts\python.exe")) {
  Join-Path $aiDir ".venv\Scripts\python.exe"
} else {
  "python"
}

Write-Host "1/3 Starting AI Service on http://localhost:8000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$aiDir'; & '$pythonCmd' -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --reload-dir app"

Write-Host "2/3 Starting Backend API on http://localhost:5001 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$beDir'; npm run dev"

Write-Host "3/3 Starting Frontend Vite on http://localhost:5173 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$feDir'; npm run dev"

Write-Host ""
Write-Host "All 3 services launched!" -ForegroundColor Cyan
Write-Host "  Frontend:   http://localhost:5173"
Write-Host "  Backend:    http://localhost:5001/api-docs"
Write-Host "  AI Service: http://localhost:8000/docs"
