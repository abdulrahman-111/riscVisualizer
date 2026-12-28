# riscVisualizer

*RISC-V Processor & System Visualizer*

**Made by C7 Team** · Special thanks to AG and Z7 · [Team credits](https://github.com/abdulrahman-111/riscVisualizer/blob/main/CREDITS.md) · [★ Star on GitHub](https://github.com/abdulrahman-111/riscVisualizer)

Extract the whole ZIP to a writable folder on Windows 10 or 11 x64. Open **Start.cmd** for riscVisualizer or **Classic.cmd** for the original five-demo visualizer. Keep the launcher open. Both use the bundled Python 3.12 and Tcl/Tk runtime, extracted on first use. No compiler, external project folder, browser or pip packages are needed. If the runtime is unavailable, the launcher checks installed Python 3.10+ with Tkinter and offers a WinGet installation.

## Documentation

Select **Documentation ↗** on the welcome screen, in the workspace toolbar or in Classic to open the [online manual](https://abdulrahman-111.github.io/riscVisualizer/) in your default browser. The lessons work offline. You can also save the [PDF manual](https://abdulrahman-111.github.io/riscVisualizer/riscVisualizer.pdf) for offline use.

## Welcome screen and audio

Press Enter or click **Get started**. Click the riscVisualizer title to replay the intro without resetting the CPU. **Sound on / off** or **M** toggles effects and saves your preference locally. Use the button in Terminal so M can still be typed. The intro fades into the workspace. Manual steps use soft tones, continuous execution stays quiet, and only the GPIO switches and mode keys use a mechanical click. The bundled effects can be regenerated with `python simulator/sounds.py`.

## Present a lesson

Choose a scenario and select **Guided**. Advance with **Next checkpoint**, click a progress segment, or use **Previous** to revisit an explanation. Each stop runs the bundled Verilated C7 to a measured cycle. The final card compares hardware results against the expected outcome. F11 toggles fullscreen. riscVisualizer starts in dark mode. Use Dark or Light in the header to switch themes.

| Scenario | Demonstration | Check |
| --- | --- | --- |
| Pipeline fundamentals | Select **Play demo** to sum the first 32 squares at 8 Hz. The Rate tab compares retirements to a hypothetical serial schedule with five equal cycles per instruction. | 64 instructions in 68 cycles, x2 = 11,440, zero stalls |
| Five-instruction warmup | Watch five independent ADDIs overlap in a single view. | Five retirements in nine cycles |
| Data forwarding | Follow WB and MEM into both ALU inputs at cycle 4. | x7 = 63, zero stalls |
| Load-use stall | Inspect Logic at cycle 5, the bubble at 6 and the bypass at 7. | x4 = 84, one stall |
| Branch flush | Compare taken and untaken BNE, then cancel two writes with BEQ. | x6 = 1, x7 = 0 |
| Memory operations | Inspect little-endian lanes, sign extension, SB and SH. | 0x80000104 contains 80FE00FE |
| UART discussion | Follow C through the receiver, CPU and transmitter. | 0x43 and 01000011 |
| GPIO board | Observe the delay between changing switches and updating LEDs. | Output 0xA5 |
| Timer interrupt | Follow the deadline, trap entry, saved PC and MRET. | One handler entry, x8 resumes at 8 |
| MiniOS boot | Follow the first tasks and timer preemption into the shell. | C7> and active kernel ticks |

## Pipeline history

The timeline stays pinned while the processor runs. Scroll over it or use the arrows to browse earlier instructions without changing the simulation. **Follow** tracks the selected clock edge. **Expand** replaces the circuit with the full retained history and a 16-row detail view. Click a position on the overview to browse that part of the trace. Select a numbered detail column to review the recorded CPU state. **Datapath** returns to the circuit.

## Take control

**Manual** continues from the selected lesson checkpoint. Using clock controls, a breakpoint, a RAM address change, switches or UART input also enters Manual. Returning to Guided reconstructs the last checkpoint from reset. Replay uses the lesson's scripted inputs. Reset in Manual reloads the selected image. Custom HEX files use Manual mode.

- Step or Right advances one rising edge. Back or Left reviews recorded snapshots. Select any available timeline column. Run resumes at the latest simulated state. The terminal log stays live during history review. Up to 512 contiguous snapshots are kept. Fast jumps retain the last 16 cycles per batch.
- Space toggles Run outside Terminal. Esc pauses. R resets outside Terminal. The speed menu offers 1, 2 and 8 Hz plus Turbo. Click an instruction row in Program to break on fetch, including speculative fetches. Scroll over Program to browse.
- Use the arrow beside Next to choose an event. Hazard includes bypasses, load-use stalls and redirects. RX stops at a CPU read of the UART data register. UART stops just after transmission. Switch is available for the bundled MiniOS. Search limits are 100,000 cycles for normal events and 1,200,000 for UART, RX, Switch and Interrupt.
- Select a stage to inspect values before the next edge. WB commits on that edge. Hazards plots the current and previous ten available cycles. The bypass rows go high for a forwarded operand and show its current source at the right. The completed bypass counter increments on the next rising edge. Logic shows the actual load-use decision alongside the input comparisons. Red timeline cells indicate held stages. CPI includes initial pipeline filling.
- Memory shows eight live words. Click the address to jump. GPIO uses input 0x10010004 and output 0x10010000. Mirror, Counter and Chase set input bits 9:8. These modes are implemented by the GPIO demo program. Live board advances to a committed LED write every 240 ms. Use Pause board to stop. Load GPIO + run switches to the board program and resets the previous simulation. For the guided lesson the first LED write commits at cycle 13.
- Source shows commented assembly for the small examples. MiniOS and custom images use disassembly of the original words. Embedded data may appear as instructions. The pipeline shows the actual live instruction words.

## UART and MiniOS

Open Terminal and click **Pop out UART**. Move the window alongside Pipeline. Both terminals share one engine, input queue and output log. Dock returns to the main terminal. In the guided UART lesson, advance to the prompt, then use Next to inject C or type your own key for manual control. Typing into a paused terminal starts Turbo. Ctrl+V pastes up to 1,024 characters. Enter replays the banner. Esc pauses riscVisualizer even though the original PowerShell demo banner says exit.

In MiniOS wait for C7>, then try **help**, **ps** or **demo** followed by Enter. The Tasks view reads the selected TCB pointer at 0x80006A04, tick count at 0x800064EC and change counter at 0x800069F4. The history shows the last eight pointer changes. These symbols and the task names belong to the packaged MiniOS build. Task selection occurs before context restore completes. Both terminals are text consoles with basic control character handling, without complete ANSI cursor emulation.

## Custom HEX

Load a Verilog word image, up to 32,768 numeric words starting at 0x80000000. Each token contains one to eight hex digits. Use @ followed by a hexadecimal word offset for sparse data. Comments can use //, # or /* ... */. The text file limit is 4 MB. Convert Intel HEX, byte dumps, ELF and Logisim headers before loading.

    00c00093  // addi x1,x0,12
    00700113  // addi x2,x0,7
    002081b3  // add x3,x1,x2
    0000006f  // jump to self

## Development

riscVisualizer uses app/visualizer.py for interaction, app/instrument.py for the datapath, controls and signal history, and app/lessons.py for guided checkpoints. It shares basic rendering and decoding routines with app/lab.py. The bin/c7-sim.exe engine runs the local RTL with a private pipe. Rebuild via simulator/rebuild.ps1 with PowerShell 7, MSYS2 UCRT64 GCC and Verilator 5.054. Classic retains app/lab.py and bin/engine.exe. Python and Tcl/Tk notices are inside bin/python312.zip. See simulator/Verilator-LICENSE.txt for the simulator library.

After first launch, run runtime\python.exe -B tests\verify_visualizer.py and runtime\python.exe -B tests\verify.py for riscVisualizer and Classic tests. Checkpoints are tied to these bundled programs and RTL. If you change a program, remeasure its checkpoint cycles and expected outcomes. Use Load HEX for variants that should run independently of the lessons.

## Folder layout

| Location | Purpose |
| --- | --- |
| app/ | riscVisualizer, lessons, shared GUI code and [Classic guide](app/Classic-README.md) |
| bin/ | Windows simulator executables and packaged Python runtime |
| programs/ | Bundled HEX images and assembly examples |
| simulator/ | C++ adapter, RTL snapshot, build and packaging scripts |
| tests/ | Standalone regression checks for both applications |
| runtime/ | Generated on first launch and excluded from the ZIP |

Run **runtime\python.exe -B simulator\package.py** from this directory to regenerate riscVisualizer.zip after changing the app. The archive excludes simulator/obj and the unpacked runtime.
