@echo off
rem The same as the script opengrok-go-mcp, for Windows 10 and later.
setlocal
set /p version=<"%~dp0VERSION"
set "arch=amd64"
if /i "%PROCESSOR_ARCHITECTURE%"=="ARM64" set "arch=arm64"
set "home=%LOCALAPPDATA%\opengrok-go-mcp\%version%"
set "program=%home%\opengrok-go-mcp.exe"
if exist "%program%" goto start

set "archive=opengrok-go-mcp_%version:~1%_windows_%arch%.zip"
set "new=%home%\new.%RANDOM%%RANDOM%"
set "sum="
for /f "tokens=1" %%s in ('findstr /e /c:"  %archive%" "%~dp0checksums.txt"') do set "sum=%%s"
if not defined sum echo opengrok plugin: checksums.txt does not have %archive%>&2& exit /b 1
mkdir "%new%"
"%SystemRoot%\System32\curl.exe" -fsSL --proto "=https" --max-time 120 -o "%new%\%archive%" "https://github.com/rokasklive/opengrok-go-mcp/releases/download/%version%/%archive%" 1>&2
if errorlevel 1 echo opengrok plugin: the download of %archive% failed, see the error of curl above. Check that this computer can reach github.com and release-assets.githubusercontent.com, and set HTTPS_PROXY if it needs a proxy. Then start a new chat.>&2& rmdir /s /q "%new%"& exit /b 1
"%SystemRoot%\System32\certutil.exe" -hashfile "%new%\%archive%" SHA256 | findstr /i /x "%sum%" >nul
if errorlevel 1 echo opengrok plugin: %archive% is not the file that was released, so it was not started. A proxy may have changed it. Try again, and do not skip this check.>&2& rmdir /s /q "%new%"& exit /b 1
"%SystemRoot%\System32\tar.exe" -xf "%new%\%archive%" -C "%new%" opengrok-go-mcp.exe 1>&2
move /y "%new%\opengrok-go-mcp.exe" "%program%" >nul
rmdir /s /q "%new%"

:start
"%program%" %*
