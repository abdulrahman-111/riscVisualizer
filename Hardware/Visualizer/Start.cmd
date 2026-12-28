@echo off
setlocal
cd /d "%~dp0"
set "ENGINE=bin\c7-sim.exe"
set "APP=app\visualizer.py"
if /i "%~1"=="--classic" (
    set "ENGINE=bin\engine.exe"
    set "APP=app\lab.py"
)
if not exist "%ENGINE%" (
    echo Missing %ENGINE%. Copy the entire Visualizer folder.
    goto fail
)
if exist "runtime\ready" goto check
if not exist "bin\python312.zip" goto installed
echo Preparing the bundled Python and Tkinter runtime...
if not exist runtime mkdir runtime
tar.exe -xf bin\python312.zip -C runtime
if errorlevel 1 powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; Expand-Archive -LiteralPath '.\bin\python312.zip' -DestinationPath '.\runtime' -Force"
if errorlevel 1 goto installed
echo ok>runtime\ready
:check
set "PY=runtime\python.exe"
call :probe && goto launch
:installed
set "PY=py -3"
call :probe && goto launch
set "PY=python"
call :probe && goto launch
where winget.exe >nul 2>&1 || goto manual
choice /m "Python with Tkinter is missing. Download and install Python 3.12 using WinGet"
if errorlevel 2 exit /b 1
winget install --id Python.Python.3.12 --exact --source winget --scope user --interactive
if errorlevel 1 goto manual
set "PY="%LocalAppData%\Programs\Python\Python312\python.exe""
call :probe && goto launch
set "PY=py -3.12"
call :probe && goto launch
:manual
echo Install Python 3.10 or newer with Tcl/Tk from https://www.python.org/downloads/windows/ then retry.
goto fail
:probe
%PY% -I -B -c "import sys, tkinter, ctypes; assert sys.version_info >= (3,10); tkinter.Tcl()" >nul 2>&1
exit /b %errorlevel%
:launch
%PY% -I -B "%APP%"
if not errorlevel 1 exit /b 0
:fail
pause
exit /b 1

