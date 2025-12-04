$nodePath = "$env:TEMP\node-v18.18.0-win-x64"
$env:Path = "$nodePath;$env:Path"

Write-Host "Verifying Node.js..." -ForegroundColor Green
& "$nodePath\node.exe" --version
& "$nodePath\npm" --version

Write-Host "`nInstalling backend..." -ForegroundColor Yellow
Set-Location "d:\Varuna_project\backend"
& "$nodePath\npm" install --legacy-peer-deps

Write-Host "`nInstalling frontend..." -ForegroundColor Yellow
Set-Location "d:\Varuna_project\frontend"
& "$nodePath\npm" install --legacy-peer-deps

Write-Host "`nStarting servers..." -ForegroundColor Green

$backendScript = @"
Set-Location 'd:\Varuna_project\backend'
`$env:Path = '$nodePath;' + `$env:Path
& '$nodePath\npm' run dev
"@

$frontendScript = @"
Set-Location 'd:\Varuna_project\frontend'
`$env:Path = '$nodePath;' + `$env:Path
& '$nodePath\npm' run dev
"@

Write-Host "Starting backend (port 3001)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendScript

Start-Sleep -Seconds 3

Write-Host "Starting frontend (port 3000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendScript

Write-Host "`nServers starting!" -ForegroundColor Green
Write-Host "Backend: http://localhost:3001" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
