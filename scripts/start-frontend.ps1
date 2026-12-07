$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$npmCommand = Get-Command npm.cmd -ErrorAction SilentlyContinue
if (-not $npmCommand) {
    $localNode = Get-ChildItem -LiteralPath (Join-Path $projectRoot '.tools') -Directory -Filter 'node-*-win-x64' -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $localNode) { throw 'Install Node.js 22.12+ or Node.js 24 LTS first. See README.md.' }
    $env:Path = $localNode.FullName + ';' + $env:Path
}
Set-Location -LiteralPath (Join-Path $projectRoot 'frontend')
& npm.cmd run dev
exit $LASTEXITCODE
