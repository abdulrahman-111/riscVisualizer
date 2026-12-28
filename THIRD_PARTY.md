# Bundled dependencies

The MIT license covers original project material. The following components keep their upstream terms.

- The [Windows runtime archive](Hardware/Visualizer/bin/python312.zip) includes Python 3.12 and Tcl/Tk. See LICENSE.txt and license.terms in the extracted runtime.
- The simulator executables use the Verilator runtime. The [bundled license](Hardware/Visualizer/simulator/Verilator-LICENSE.txt) includes the LGPL and GPL texts. The [riscVisualizer adapter](Hardware/Visualizer/simulator/lab.cpp), [RTL](Hardware/Visualizer/simulator/rtl/) and [build script](Hardware/Visualizer/simulator/rebuild.ps1) are included. The riscVisualizer build targets [Verilator 5.054](https://github.com/verilator/verilator/tree/v5.054).

Logisim-evolution, Icarus Verilog and Questa are external tools. They are installed separately.
