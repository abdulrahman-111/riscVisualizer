# riscVisualizer

**[Interactive documentation](https://abdulrahman-111.github.io/riscVisualizer/)** · [Download the 24-page technical manual](https://abdulrahman-111.github.io/riscVisualizer/riscVisualizer.pdf) · [Website source](website/)

**Made by C7 Team** · [Code signing policy](docs/signing.md) · [Team credits](CREDITS.md) · [★ Star on GitHub](https://github.com/abdulrahman-111/riscVisualizer)

Explore a 32-bit RISC-V processor one clock cycle at a time. Follow an instruction through five stages, see why a load makes the next instruction wait, and measure how rearranging two instructions changes the run time of a loop.

**[Download riscVisualizer for Windows x64](https://github.com/abdulrahman-111/riscVisualizer/releases/latest/download/riscVisualizer.exe)** · [Release notes](https://github.com/abdulrahman-111/riscVisualizer/releases/latest) · [SHA-256 checksum](https://github.com/abdulrahman-111/riscVisualizer/releases/latest/download/riscVisualizer.exe.sha256)

Double-click **riscVisualizer.exe** on Windows 10 or 11 x64. In v1.0.1 select **Documentation ↗** from the welcome screen, workspace or Classic viewer to open the online guide. For offline use, download the [PDF release asset](https://github.com/abdulrahman-111/riscVisualizer/releases/download/v1.0.1/riscVisualizer.pdf). All ten lessons run offline. The 11.7 MB download includes Python, Tk and the C7 simulator. You can run it without installing anything or downloading the source. The app unpacks its files into a temporary folder and removes them on normal exit.

[Source ZIP](https://github.com/abdulrahman-111/riscVisualizer/archive/refs/heads/main.zip) · [riscVisualizer controls](Hardware/Visualizer/README.md) · [Circuit files](Hardware/Logisim/) · [Benchmark results](benchmarks/comparison/) · [Contribute](CONTRIBUTING.md)

## See riscVisualizer in action

**Why does the processor pause?** At cycle 5, the load in Execute has calculated an address but has yet to fetch the new value for x3. The addition in Decode needs it. The Logic panel shows the register match that triggers a one-cycle stall.

![The live datapath, hazard detector and timeline at cycle 5 of the load-use lesson](website/screenshots/visualizer/pipeline.png)

| Start a lesson | Experiment with switches and LEDs |
|---|---|
| [![The riscVisualizer welcome screen with team credits and a Get started button](website/screenshots/visualizer/welcome.png)](website/screenshots/visualizer/welcome.png) | [![Light theme showing switches at A5 and LEDs at 55 in the GPIO lesson](website/screenshots/visualizer/gpio.png)](website/screenshots/visualizer/gpio.png) |
| Select **Get started** to open the first of ten guided lessons. | The switches changed to 0xA5. The LEDs still show 0x55 until the CPU writes the new value. |

## Choose your starting point

riscVisualizer reads live signals from a Verilator simulation of the C7 processor and its peripherals. You can also explore the circuits in Logisim or run the Verilog tests independently.

| I want to… | Start here | What I need |
|---|---|---|
| Teach or explore a lesson | [Download the app](https://github.com/abdulrahman-111/riscVisualizer/releases/latest/download/riscVisualizer.exe) | Windows 10 or 11 x64 |
| Trace wires and clock a circuit | [Logisim walkthrough](#open-a-circuit-in-logisim) | Logisim-evolution 5.0.0 |
| Read the hardware design | [Single-cycle CPU](Hardware/Single_cycle_RTL/cpu.v) · [Pipeline guide](Hardware/PipeLined_RTL/PIPELINE.md) | Text editor |
| Compare CPU performance | [Experiments](#run-the-benchmarks) | Python 3.10+ and Icarus Verilog with `vvp` |
| Explore interrupts and devices | [Virtual board and memory map](Hardware/SoC/README.md) | riscVisualizer or an RTL simulator |

## Start your first lesson

1. [Download riscVisualizer.exe](https://github.com/abdulrahman-111/riscVisualizer/releases/latest/download/riscVisualizer.exe). Version 1.0.1 is unsigned. See the [code signing policy](docs/signing.md) for the status of future releases. To verify it, run `Get-FileHash .\riscVisualizer.exe -Algorithm SHA256` in PowerShell from the download folder and compare it with the [published checksum](https://github.com/abdulrahman-111/riscVisualizer/releases/latest/download/riscVisualizer.exe.sha256).
2. Double-click **riscVisualizer.exe**. If you already have the source checkout, you can also run [riscVisualizer.cmd](riscVisualizer.cmd) from its root.
3. Press **Enter**. Choose **Load-use stall**, select **Guided**, then use **Next checkpoint**. The program loads 42 into register x3 and immediately needs it for an addition.
4. At cycle **5**, inspect **Logic**. The load has calculated an address. Its data is still in memory. Predict what would happen if the addition used that address as its operand.
5. At cycle **6**, fetch and decode hold their instructions. Execute gets an empty slot called a *bubble*. At cycle **7**, the loaded value reaches the adder through a forwarding path. Finish the lesson and check **x4 = 84** and **one stall**.

Try **Data forwarding** next. Why can the adder take both operands from earlier instructions at cycle 4 without a stall? Compare the time when an arithmetic result becomes available with the time when a load returns data.

### Choose a classroom exercise

| Lesson | Question to investigate | Check your work |
|---|---|---|
| Five-instruction warmup | How many clocks do five independent instructions need? | 9 clocks |
| Pipeline fundamentals | How quickly can the CPU add 32 squares? | 64 instructions in 68 clocks, x2 = 11,440 |
| Branch flush | What happens to the two instructions after a taken branch? | x6 = 1, x7 = 0 |
| Memory operations | Which bytes change after a partial store? | Word at 0x80000104 = 0x80FE00FE |
| UART discussion | How does the serial port encode C? | 0x43, binary 01000011 |
| GPIO board | Can the LEDs mirror the input switches? | 0xA5 |
| Timer interrupt | Where does execution resume after the handler? | x8 reaches 8 |
| MiniOS boot | Can a timer interrupt running software? | Shell prompt and advancing ticks |

Use **Manual** for single steps. **Right** advances the clock, **Left** reviews history, **Space** runs or pauses outside the terminal, and **R** resets. Returning to Guided replays the selected checkpoint. See the [complete riscVisualizer guide](Hardware/Visualizer/README.md) for breakpoints, custom programs, keyboard controls and the original Classic viewer.

### Read a pipeline trace

Each row follows one instruction through fetch (IF), decode (ID), execute (EX), memory (MEM) and writeback (WB). In this example a branch depends on a load. It waits one cycle for x4, then redirects fetch. The two younger instructions are discarded before they can change processor state.

![A load followed by a dependent taken branch. Execute is empty in cycles 4, 6 and 7.](website/diagrams/pipeline-timing.png)

### Run your own program

Save these four lines as `add.hex` in a plain text editor and select **Load HEX** in riscVisualizer. Step until x3 becomes **19**. The last instruction loops forever, so pause manually.

```text
00c00093
00700113
002081b3
0000006f
```

The first two words put 12 and 7 in x1 and x2. The third adds them. riscVisualizer loads up to 32,768 words at address `0x80000000`. Use a hexadecimal word per line. [Example programs](Hardware/Visualizer/programs/) include commented assembly. The Logisim images below use a different header and start address.

## Get the circuits and source code

For the Logisim circuits, Verilog, benchmarks or app source, [download the source ZIP](https://github.com/abdulrahman-111/riscVisualizer/archive/refs/heads/main.zip) and extract it, or run `git clone https://github.com/abdulrahman-111/riscVisualizer.git`. The standalone download includes the interactive lessons and simulated board. Use `.\riscVisualizer.exe --classic` in PowerShell to open the original five-demo viewer.

## Open a circuit in Logisim

Download [Logisim-evolution](https://github.com/logisim-evolution/logisim-evolution/releases). All supplied circuits were saved with version 5.0.0. Open the entry file from the extracted folder and keep its companion circuits beside it.

| Design | Open | Program |
|---|---|---|
| Single-cycle | [Main.circ](Hardware/Logisim/Ag/SingleCycle/Main.circ) | [Integration image](Hardware/Logisim/Ag/SingleCycle/rv32i_cpu_integration.hex) |
| Five-stage pipeline | [Main.circ](Hardware/Logisim/Ag/Pipelined/Main.circ) | [Comprehensive image](Hardware/Logisim/Ag/Pipelined/RV32I_Comprehensive_Test.hex) |
| Z7 alternative design | [CPU.circ](Hardware/Logisim/Z7/CPU.circ) | [Test image](Hardware/Logisim/Z7/test_program.hex) |

Find the instruction ROM inside the instruction memory circuit. Right-click the ROM, choose **Load Image**, select the matching file, reset the CPU and advance the clock manually. Start with the [single-cycle assembly](Hardware/Logisim/Ag/SingleCycle/text.asm). Follow the first three instructions and look for x3 = 15. For the pipeline, compare the final registers with the [reference values](Hardware/Logisim/Ag/Pipelined/RV32I_Expected_Final_Values.md). The reference describes the expected PASS loop, not a verified circuit run.

## Run the benchmarks

[Explore the measured results](https://abdulrahman-111.github.io/riscVisualizer/#/results/1) · [Compare instruction schedules](https://abdulrahman-111.github.io/riscVisualizer/#/bench/1) · [Interpret FPGA estimates](https://abdulrahman-111.github.io/riscVisualizer/#/clocks/1)

From the repository root, with `python`, `iverilog` and `vvp` on PATH, run the following commands. Use `python3` if that is your Python command. The scripts use the standard library.

```sh
python benchmarks/comparison/run.py
python benchmarks/run.py
python benchmarks/run.py --all
```

The first command runs five matched programs on each standalone CPU. The second runs the original sum benchmark. The third includes that benchmark and 38 additional CPU and system-on-chip testbenches. A failure stops the script. The MiniOS test takes longer than the small instruction tests.

| Program | Instructions retired | Single-cycle clocks | Pipeline clocks | Pipeline load stalls |
|---|---:|---:|---:|---:|
| Independent additions | 61 | 61 | 65 | 0 |
| Dependent additions | 61 | 61 | 65 | 0 |
| Branch countdown | 514 | 514 | 1,028 | 0 |
| Sum with immediate load use | 1,283 | 1,283 | 2,053 | 256 |
| Sum with scheduled decrement | 1,283 | 1,283 | 1,797 | 0 |

**Try explaining the last two rows.** Both programs sum 1 through 256 and leave 32,896 in x2. The scheduled version moves an independent decrement between the load and the addition. That saves one cycle per iteration. Pipeline cycles per instruction (CPI) fall from 1.600 to 1.401. Inspect the [testbench](benchmarks/comparison/comparison_tb.v) to see the two instruction orders.

Elapsed time depends on both cycle count and clock period. The [comparison report](benchmarks/comparison/README.md) separates measured simulation counts from projected FPGA timing. The scripts reproduce cycle counts only. riscVisualizer's five-cycle serial illustration uses a different baseline from the single-cycle RTL tested here.

## How the pieces fit together

- The two standalone CPUs have separate 64-word instruction memories. Compile them separately because they share module names. Each has a `testbenches` directory with a Questa script.
- The [SoC](Hardware/SoC/) reuses pipeline modules through [rtl.f](Hardware/SoC/rtl.f) and adds 128 KiB of shared RAM, a serial port, GPIO and a timer. Its MiniOS test uses the packaged riscVisualizer image and matching trace symbols. The full kernel sources live in [C7](https://github.com/Ziad-7/C7/tree/6b0343d3e712a0ac143a8c4d9f9c1637a0e74318/Software).
- riscVisualizer uses its own [RTL snapshot](Hardware/Visualizer/simulator/rtl/) and compiled Windows engine. Changes to Logisim or the standalone Verilog files do not update the app. See [development instructions](CONTRIBUTING.md) for rebuilding and testing.
- These are teaching models with selected RV32I and machine-mode features. The tests cover specific programs and behaviors. Full ISA certification and physical FPGA validation are outside their scope.

## Troubleshooting

- **The standalone app fails to start** — check the SHA-256 checksum and confirm that Windows can write to your temporary directory.
- **The source launcher closes immediately** — run `.\riscVisualizer.cmd` from PowerShell to see the error. Check that you extracted the entire archive to a writable folder and that `Hardware/Visualizer/bin` is present.
- **Missing simulator command** — verify that `iverilog -V` and `vvp -V` work in the terminal running Python. The bundled riscVisualizer runtime is separate from these tools.
- **Wrong program or missing library** — use the image paired with your circuit and preserve filenames, including spaces. riscVisualizer expects raw Verilog words. Logisim images begin with `v2.0 raw`.

## Credits and license

**Made by C7 Team.** Special thanks to **AG (Abdelrahman Gomaa)** and **Z7 (Ziad Ahmed)** for their work on the processor designs and interactive visualizer. [Meet the team and explore each contribution](CREDITS.md).

If you use riscVisualizer in class or for self-study, [visit the repository](https://github.com/abdulrahman-111/riscVisualizer) and select **Star**.

Original project work is available under the [MIT License](LICENSE). You can use, modify and share it in courses, workshops and independent projects. Keep the copyright and license notice with copies. Bundled third-party components retain [their own licenses](THIRD_PARTY.md).
