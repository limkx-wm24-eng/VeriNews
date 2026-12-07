$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectRoot
$pythonExe = Join-Path $projectRoot '.venv\Scripts\python.exe'
if (-not (Test-Path -LiteralPath $pythonExe)) { throw 'Create .venv and install backend/requirements-dev.txt first. See README.md.' }
$serverArgs = @('-m', 'uvicorn', 'app.main:app', '--app-dir', 'backend', '--host', '127.0.0.1', '--port', '8000')
if (Test-Path -LiteralPath '.env') { $serverArgs += @('--env-file', '.env') }
& $pythonExe @serverArgs
exit $LASTEXITCODE
