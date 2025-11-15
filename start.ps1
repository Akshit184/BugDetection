# Start BugPilotAI Application
Write-Host "Starting BugPilotAI..." -ForegroundColor Green

# Start Backend in new window
Write-Host "Starting Backend Server on port 8000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; Write-Host 'Backend Server Starting...' -ForegroundColor Yellow; python app.py"

# Wait for backend to start
Start-Sleep -Seconds 3

# Start Frontend in new window
Write-Host "Starting Frontend Server on port 5000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; Write-Host 'Frontend Server Starting...' -ForegroundColor Yellow; npm run dev"

# Wait and test
Start-Sleep -Seconds 5

Write-Host "`nTesting servers..." -ForegroundColor Green

# Test Backend
try {
    $backendResponse = Invoke-WebRequest -Uri "http://localhost:8000/api/health" -UseBasicParsing -TimeoutSec 5
    Write-Host "✓ Backend is running on http://localhost:8000" -ForegroundColor Green
    Write-Host "  Supabase: $($backendResponse.Content | ConvertFrom-Json | Select-Object -ExpandProperty supabase)" -ForegroundColor Yellow
    Write-Host "  Gemini: $($backendResponse.Content | ConvertFrom-Json | Select-Object -ExpandProperty gemini)" -ForegroundColor Yellow
} catch {
    Write-Host "✗ Backend failed to start" -ForegroundColor Red
}

# Test Frontend
try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost:5000" -UseBasicParsing -TimeoutSec 5
    Write-Host "✓ Frontend is running on http://localhost:5000" -ForegroundColor Green
} catch {
    Write-Host "✗ Frontend failed to start" -ForegroundColor Red
}

Write-Host "`n====================================" -ForegroundColor Magenta
Write-Host "BugPilotAI Application Started!" -ForegroundColor Magenta
Write-Host "====================================" -ForegroundColor Magenta
Write-Host "Frontend: http://localhost:5000" -ForegroundColor Cyan
Write-Host "Backend:  http://localhost:8000" -ForegroundColor Cyan
Write-Host "`nIMPORTANT: Add your GEMINI_API_KEY to backend\.env file" -ForegroundColor Yellow
Write-Host "Get your key from: https://aistudio.google.com/app/apikey" -ForegroundColor Yellow
Write-Host "`nPress any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
