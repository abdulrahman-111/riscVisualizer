# C7 virtual board

Run commands from Hardware/SoC. The board uses the pipeline components listed in
[rtl.f](rtl.f) and its own top-level integration. The original pipeline CPU and
its small Harvard memories are separate regression targets.

## Quick start

In Windows PowerShell with MSYS2 UCRT64 tools on PATH, run
`python board.py --check` to compile the Verilator model and check a byte
exchange and GPIO. Expect C7. Run `python board.py` to use the terminal.
The CPU prints C and echoes typed characters. Esc exits. The first build
requires Python, verilator_bin and g++. Set VERILATOR_ROOT if installed
outside C:/msys64/ucrt64/share/verilator. This host adapter uses Windows conio.
The virtual clock advances as fast as the host allows.

In Questa, change directory to Hardware/SoC and run these commands.

```tcl
do C7-SoC.do
quit -sim
do C7-SoC.do soc_pipeline_tb
```

The first bench checks the supplied boot image, MMIO, CSR operations, exceptions,
ECALL, MRET and repeated timer interrupts. In the last scenario inspect
Traps and Timer. The first timer interrupt must save 0x80000028, prevent the
GPIO store, then retry it once after return. The next interrupt stops a loop
that never yields. The second bench checks the pipeline with relocated code
and data. Each test uses the boot image or injects instructions in simulation.

## MiniOS in Questa

From Hardware/SoC run `do C7-SoC.do minios_tb`. This bench loads the bundled riscVisualizer MiniOS image and its matching testbenches/trace.hex, writes build/irq.csv and stops at the first prompt. Use riscVisualizer for interactive input.

## Hardware contract for the kernel

One RV32 little-endian hart, M-mode only. Use RV32I plus Zicsr, ILP32,
freestanding. Exclude compressed instructions, hardware multiply/divide,
atomics and floating point. WFI acts as a no-op. FENCE has no additional
work on the ordered bus. FENCE.I redirects to PC+4 to refetch.
No operating system, firmware, device tree or SBI is supplied by the board.

| Address | Access | Function |
|---|---|---|
| 0x80000000 to 0x8001FFFF | aligned byte, halfword or word | Unified 128 KiB executable RAM |
| 0x10000000 | byte | UART read consumes RX, write submits TX |
| 0x10000005 | byte read | UART bit 0 RX ready, bit 5 TX empty, bit 6 idle |
| 0x10010000 | word read/write | GPIO output latch |
| 0x10010004 | word read | GPIO inputs, set with --switches, default zero |
| 0x02004000 and 0x02004004 | word read/write | mtimecmp low and high |
| 0x0200BFF8 and 0x0200BFFC | word read/write | mtime low and high |

Reset fetches at 0x80000000. A suitable initial stack pointer is 0x80020000,
with space reserved below it. boot.hex uses one 32-bit hexadecimal instruction
or data word per entry. Entry zero corresponds to the reset address.
An @ directive sets a word offset from the RAM base. The file loads at
simulation start. Reset does not reload RAM. Initialize BSS in startup code.
Keep the supplied image for regression tests. Back it up before trying another.
The board reads a memory image, not an ELF binary.

UART has one holding register per direction. Poll before writing or reading.
A write while full and blocked is discarded. An empty read returns zero.
These offsets are a small polling subset of a 16550. There is no baud model,
serial bitstream or external interrupt controller. The timer is the sole IRQ.

mtime increments every clock. At 10 MHz, 10,000 ticks represent 1 ms.
Read high, low, high and retry if the high values differ. To update mtimecmp,
write 0xffffffff to low, the desired high word, then the desired low word.
The IRQ stays pending while mtime >= mtimecmp. Set the next deadline before
returning. A 64-bit counter is important even on this 32-bit core.

## Trap walkthrough

1. Set mtvec to a four-byte-aligned handler. Only direct mode is implemented.
2. Program the comparator, set mie.MTIE (bit 7), then mstatus.MIE (bit 3).
3. At a valid EX instruction, the CPU can take the interrupt before that
   instruction executes. Older MEM and WB operations finish. IF and ID are
   flushed and the interrupted instruction cannot enter MEM.
4. Hardware saves pcE in mepc, sets mcause and mtval, copies MIE to MPIE
   and clears MIE. No general registers are automatically stacked.
5. The kernel saves task registers, services the cause and restores
   the selected context. MRET redirects to mepc and restores MIE from MPIE.
   Resume timer interrupts at mepc. Advance mepc by four for a handled ECALL.

| CSR | Number | Implemented behavior |
|---|---|---|
| mstatus | 0x300 | MIE, MPIE, fixed MPP=M |
| mie | 0x304 | MTIE |
| mtvec | 0x305 | direct, aligned |
| mscratch | 0x340 | handler scratch |
| mepc | 0x341 | aligned return address |
| mcause | 0x342 | trap reason |
| mtval | 0x343 | fault detail |
| mip | 0x344 | hardware MTIP |
| mhartid | 0xf14 | read-only zero |

Timer cause is 0x80000007. Synchronous causes are instruction alignment (0),
fetch access (1), illegal instruction (2), breakpoint (3), load alignment (4),
load access (5), store alignment (6), store access (7) and M-mode ECALL (11).
The hardware implements the six CSR read/modify/write forms and traps unknown
CSR addresses. This is a teaching subset, without full privilege compliance.

## Source tour

- soc.v wires unified RAM, byte lanes and devices to the core.
- c7_core.v uses the original stage registers and forwarding units. It carries
  the full instruction into EX, routes old CSR values through writeback,
  and treats a load followed by a register CSR instruction as a dependency.
- address_map.v checks EX access legality and selects the MEM device.
- machine.v implements instruction legality, saved CSRs and trap priority.
- machine_timer.v and virtual_uart.v implement the timer and byte console.
- board.cpp and board.py drive the host simulation. No kernel runs in them.

QEMU virt is a separate comparison target. Its RAM base, CLINT offsets and
UART polling addresses overlap this design. Its boot environment, device set,
RAM capacity and interrupt infrastructure are different. Physical deployment
would require clock and pin integration and validating memory latency and timing.

