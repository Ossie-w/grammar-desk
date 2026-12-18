$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$env:TEMP = Join-Path $PSScriptRoot 'cache'
$env:TMP = $env:TEMP
$env:npm_config_cache = Join-Path $env:TEMP 'npm'
$env:npm_config_userconfig = Join-Path $PSScriptRoot 'config\npmrc'
function Invoke-ProjectGit {
  & git @args
  if ($LASTEXITCODE -ne 0) {throw 'Git operation failed'}
}
if ((Invoke-ProjectGit branch --show-current) -ne 'main') {throw 'Switch to main first'}
if ((Invoke-ProjectGit remote get-url --push origin) -ne 'https://github.com/Ossie-w/grammar-desk.git') {throw 'Check repository URL'}
if (Invoke-ProjectGit diff --cached --name-only) {throw 'Review staged files first'}
& npm.cmd run build:pages
if($LASTEXITCODE -ne 0){throw 'Build failed'}
Invoke-ProjectGit add -u
Invoke-ProjectGit add -- 'docs/index.html' 'docs/.nojekyll' 'docs/assets/*.js' 'docs/assets/*.css' 'docs/assets/*.mjs' 'docs/assets/study.svg'
$changes = Invoke-ProjectGit diff --cached --name-only
if ($changes) {
  foreach ($file in $changes) {
    if ($file -match '^(data|logs|cache|exports|backups|config)/|\.pdf$|\.db|\.env|content/(book\d+|catalog)\.json') {throw 'Private file detected'}
  }
  Invoke-ProjectGit diff --cached --stat
  Invoke-ProjectGit commit -m 'Update Grammar Desk and rebuild Pages'
}
Invoke-ProjectGit push origin main

