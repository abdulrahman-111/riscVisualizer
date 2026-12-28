# Made by C7 Team

[Back to riscVisualizer](README.md) · [★ Star riscVisualizer on GitHub](https://github.com/abdulrahman-111/riscVisualizer)

The project began with a single-cycle RISC-V processor. Each member designed part of the datapath that students can now explore in riscVisualizer.

## Special thanks to AG and Z7

### [Abdelrahman Gomaa (AG)](https://github.com/abdulrahman-111)

AG built the branch-equality logic and integrated the original processor. He developed the [five-stage Logisim pipeline](Hardware/Logisim/Ag/Pipelined/Main.circ) and [pipelined Verilog core](Hardware/PipeLined_RTL/), worked on the original Pipeline Lab and UART demo, and documented the [CPU benchmarks](benchmarks/comparison/).

### [Ziad Ahmed (Z7)](https://github.com/Ziad-7)

Z7 built the register file and data memory, expanded the [single-cycle Logisim processor](Hardware/Logisim/Z7/CPU.circ) and worked on the [Verilog design](Hardware/Single_cycle_RTL/). He developed the [interactive visualizer](Hardware/Visualizer/), including its guided lessons, pipeline history, GPIO controls and sound effects.

## Processor design team

### Seif Haytham

Seif designed the arithmetic logic unit (ALU) and its decoder. In **Data forwarding**, watch how the processor selects the operands for an addition before both values reach the register file.

### Abdelrahman Essmat

Abdelrahman designed the program counter, instruction memory and multiplexers. In **Branch flush**, follow the program counter as the processor switches from sequential fetch to the branch target.

### Mohamed Allam

Mohamed designed the immediate generator and control unit. In **Memory operations**, follow how the processor uses the offset encoded in an instruction to calculate a memory address.

## MiniOS contributors

The **MiniOS boot** lesson runs an image from the [original C7 project](https://github.com/Ziad-7/C7/tree/6b0343d3e712a0ac143a8c4d9f9c1637a0e74318/Software). Thanks to Seif Haytham for kernel services and synchronization, Abdelrahman Essmat for timer and interrupt handling, **mohammedwagih2004-creator** for the UART driver and interactive console, and AG for system integration and verification.

If riscVisualizer helped you teach or understand a processor, [open the repository](https://github.com/abdulrahman-111/riscVisualizer) and select **Star**.
