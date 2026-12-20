$ErrorActionPreference = 'Stop'
$root = Join-Path $env:LOCALAPPDATA 'OECS-POS-App'
New-Item -ItemType Directory -Force -Path $root | Out-Null
foreach ($name in @('index.html','Desktop_Register.py')) {
  Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $root -Force
}
$runtime = Join-Path $root 'runtime'
$python = Join-Path $runtime 'python.exe'
if (!(Test-Path $python)) {
  $zip = Join-Path $root 'python-runtime.zip'
  $arch = if ([Environment]::Is64BitOperatingSystem) {'amd64'} else {'win32'}
  Invoke-WebRequest -UseBasicParsing -Uri "https://www.python.org/ftp/python/3.13.11/python-3.13.11-embed-$arch.zip" -OutFile $zip
  Expand-Archive -LiteralPath $zip -DestinationPath $runtime -Force
  Remove-Item -LiteralPath $zip
}
& $python -c "import sqlite3, http.server; print(sqlite3.sqlite_version)"
if ($LASTEXITCODE -ne 0) { throw 'Runtime self-test failed' }
$desktop = [Environment]::GetFolderPath('Desktop')
$shell = New-Object -ComObject WScript.Shell
$link = $shell.CreateShortcut((Join-Path $desktop 'OECS POS - Sonrisa.lnk'))
$link.TargetPath = $python
$link.Arguments = '"' + (Join-Path $root 'Desktop_Register.py') + '" --client Sonrisa'
$link.WorkingDirectory = $root
$link.Save()
Start-Process -FilePath $python -ArgumentList $link.Arguments -WorkingDirectory $root
