# Made by the C7 Team

[Back to riscVisualizer](README.md) · [★ Star riscVisualizer on GitHub](https://github.com/abdulrahman-111/riscVisualizer)

Five specialized hardware and systems architects built the C7 RV32I processor from digital logic gates to MiniOS — each owning a distinct subsystem that students can trace live in riscVisualizer.

## Special thanks to AG and Z7

### [Abdelrahman Gomaa (AG)](https://github.com/abdulrahman-111) — Chief Pipeline & Performance Architect

AG took C7 from a single-cycle datapath to a five-stage pipelined processor. He built the branch-equality logic and integrated the original processor, developed the [five-stage Logisim pipeline](Hardware/Logisim/Ag/Pipelined/Main.circ) and [pipelined Verilog core](Hardware/PipeLined_RTL/), created the original Pipeline Lab and UART demo, and engineered the matched [RTL benchmarks and ECP5-25K timing study](benchmarks/comparison/).

### [Ziad Ahmed (Z7)](https://github.com/Ziad-7) — Chief Visualizer & Datapath Storage Architect

Z7 built the processor’s architectural storage — the register file and data memory — expanded the [single-cycle Logisim processor](Hardware/Logisim/Z7/CPU.circ) and worked on the [single-cycle Verilog RTL](Hardware/Single_cycle_RTL/). He created the [interactive riscVisualizer desktop studio](Hardware/Visualizer/), including its ten guided lessons, 512-cycle pipeline history, interactive GPIO board controls, and clock-edge audio feedback.

## Core Architecture & MiniOS Specialists

### [Seif Haytham (SH)](https://github.com/SEIF-HAYTHAM) — Arithmetic Core & Kernel Concurrency Architect

Seif engineered the processor’s execution heart: the 32-bit Arithmetic Logic Unit (ALU) and its RV32I operation decoder. In **Data forwarding**, watch his execution core consume bypassed operands before results reach the register file. On the OS layer, he built MiniOS kernel services and task synchronization.

### [Abdelrahman Essmat (AE)](https://github.com/abdelrahmanessmat10) — Fetch, CLINT Timing & Trap Systems Architect

Abdelrahman engineered instruction delivery and preemptive timing: the Program Counter (PC), instruction memory, and datapath multiplexers, plus the 64-bit CLINT machine timer (`mtime` / `mtimecmp`) and interrupt trap handling. In **Branch flush** and **Timer interrupt**, follow his PC redirect and `mepc` / `MRET` return paths.

### [Mohamed Allam (MA)](https://github.com/mohammedwagih2004-creator) — Instruction Decode & Serial I/O Systems Architect

Mohamed engineered the decode front end and serial I/O: the RV32I Immediate Generator (I, S, B, U, and J formats) and main Control Unit, alongside the MiniOS virtual UART driver (`0x10000000`) and interactive serial console. In **Memory operations** and **GPIO and UART**, follow his decoded offsets and live terminal traffic.

## MiniOS origin

The **MiniOS boot** lesson runs an image from the [original C7 project](https://github.com/Ziad-7/C7/tree/6b0343d3e712a0ac143a8c4d9f9c1637a0e74318/Software), bringing together Seif Haytham’s kernel synchronization, Abdelrahman Essmat’s timer and interrupt subsystem, Mohamed Allam’s (`@mohammedwagih2004-creator`) UART driver and console, and AG’s system integration and verification.

If riscVisualizer helped you teach or understand a processor, [open the repository](https://github.com/abdulrahman-111/riscVisualizer) and select **Star**.
