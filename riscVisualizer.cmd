@echo off
setlocal
pushd "%~dp0Hardware\Visualizer" || exit /b 1
call Start.cmd
popd
