# Contributing to riscVisualizer

A useful contribution can be a clearer explanation, a small program that exposes a hazard, a reproducible bug report or a hardware fix. For issues, include your operating system, tool versions, lesson or input, steps, expected outcome and observed cycle or register values. Remove personal information from logs.

Fork the repository, create a branch and keep the change focused. In your pull request describe what students should see and which checks you ran. Submit original work or material you have permission to share under the project license.

## Hardware and benchmarks

Run both commands from the root with Python 3.10+ and Icarus Verilog installed.

```sh
python benchmarks/comparison/run.py
python benchmarks/run.py --all
```

Add a regression for changed behavior. For a Logisim change, include the entry file, program image, reset procedure and observed register values. Open the circuit from a fresh copy to catch missing libraries.

## riscVisualizer on Windows x64

Launch riscVisualizer.cmd once to extract the runtime. Close the app. In PowerShell run the tests from the visualizer directory.

```powershell
cd Hardware/Visualizer
.\runtime\python.exe -B tests/verify_visualizer.py
.\runtime\python.exe -B tests/verify.py
```

riscVisualizer uses app/visualizer.py, app/instrument.py and app/lessons.py. Pair each new lesson with its assembly, word image, checkpoints and a final state check. Remeasure checkpoints if instruction timing changes.

To rebuild the riscVisualizer engine after editing simulator/rtl or simulator/lab.cpp, use PowerShell 7 with MSYS2 UCRT64 GCC and Verilator 5.054 at the paths in [rebuild.ps1](Hardware/Visualizer/simulator/rebuild.ps1). Run `pwsh -File simulator/rebuild.ps1` from Hardware/Visualizer and repeat the tests. The script replaces bin/c7-sim.exe. The legacy Classic viewer uses its own prebuilt engine.exe.

Keep build products, unpacked runtimes, personal paths and student records out of commits. Include license notices when redistributing the app.

## Build the standalone Windows app

From the repository root on Windows x64, run the following with Python 3.10+ and the Windows .NET Framework 4.x compiler.

```powershell
python Hardware/Visualizer/simulator/build_windows.py
```

The script embeds the runtime, both simulator engines, lessons, sounds, tests and notices. It runs both regression suites using the packaged executable and writes `riscVisualizer.exe` and `riscVisualizer.exe.sha256` to `Hardware/Visualizer/build/`. The build is unsigned. Run the app with `--classic` to open the original viewer or `--verify` to repeat the tests. The default launch opens the guided visualizer.
