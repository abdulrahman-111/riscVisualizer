# Optional developer rebuild with MSYS2 UCRT64 GCC and Verilator
param([string]$MsysRoot = 'C:/msys64')
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$env:Path="$MsysRoot\ucrt64\bin;$env:Path"
$env:VERILATOR_ROOT=("$MsysRoot/ucrt64/share/verilator").Replace("\","/")
$inc="$env:VERILATOR_ROOT/include"
verilator_bin --cc --public-flat-rw --top-module C7SoC --Mdir obj (Get-ChildItem rtl/*.v | ForEach-Object {"rtl/"+$_.Name})
if ($LASTEXITCODE) {throw 'Verilation failed'}
g++ -std=c++20 -O2 -static -DVL_TIME_CONTEXT -Iobj "-I$inc" "-I$inc/vltstd" lab.cpp (Get-ChildItem obj/*.cpp).FullName "$inc/verilated.cpp" "$inc/verilated_threads.cpp" "$inc/verilated_dpi.cpp" -o ../bin/c7-sim.exe
if ($LASTEXITCODE) {throw 'Compilation failed'}
