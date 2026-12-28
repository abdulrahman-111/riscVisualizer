# riscVisualizer Classic

Extract the entire ZIP to a writable folder on Windows 10 or 11 x64. Double-click **Classic.cmd**. Keep its console open while using the lab.

The first launch unpacks the included Python 3.12 and Tcl/Tk runtime. No pip packages, browser, network, compiler or other C7 folders are needed. If the runtime is unavailable, Classic.cmd checks installed Python 3.10+ with Tkinter and offers a WinGet installation if needed. Leave Tcl/Tk selected in the installer.

## Five demonstrations

1. **Data forwarding** opens at cycle 4. Select EX. The ADD receives x1 = 12 from WB and x2 = 7 from MEM, yielding 19. Reset to start at cycle 0.
2. **Load-use stall** — choose Next stall from the arrow menu, then click the event button. The load in EX is producing x3 for the ADD in ID. Step once to see PC and IF/ID held and a bubble in EX. Step again for WB forwarding.
3. **Branch flush** — use Next redirect. Compare the target PC with IF after stepping. Two younger instructions are invalidated. The skipped writes leave x7 at zero.
4. **UART discussion** — press Run at Turbo speed. Type C or 7 with UART selected. Press Enter to replay the message.
5. **MiniOS** — press Run and wait for C7>. Type help and press Enter. The compact UART pane is a character log, with limited terminal formatting.

## Controls

- Step and Right advance one cycle. Back and Left inspect up to 512 consecutive recorded snapshots. Run resumes from the latest live state. Reset reloads the selected image, clears RAM, and resets the clock.
- Space starts or pauses, R resets, and Esc pauses. Printable keys go to the CPU while UART is selected. UART output stays live when reviewing history.
- Click a stage for its signals. Each snapshot shows settled values before the next rising edge. WB commits on that edge. Counters reflect completed edges. CPI includes startup.
- Select a stop condition with the small arrow, then click Next. Hazard includes forwarding, load-use stalls and redirects. Redirects include jumps and traps. Search stops after 100,000 cycles. Turbo shows the final 16 cycles of each 20,000-cycle batch. Skipped history is discarded.
- Click a program row to break on fetch, including speculative fetches. Scroll over Program to browse the original image. The live pipeline shows actual fetched words. Select a recorded cycle in the timeline to inspect it. Red cells indicate holds.

## Load HEX

Use Load HEX to open a word-oriented Verilog memory image. The file is read locally. Each word is a 32-bit numeric value written as up to eight hex digits. The first word is at 0x80000000. RAM contains 32,768 words. Use @ followed by a hexadecimal word offset for sparse data. Comments can use // or /* ... */. File limit is 4 MB. Convert byte dumps, Intel HEX, ELF, and Logisim headers before use.

    00c00093  // addi x1,x0,12
    00700113  // addi x2,x0,7
    002081b3  // add x3,x1,x2
    0000006f  // jump to self

## Implementation

app/lab.py uses a Tk canvas and a private stdin/stdout pipe to bin/engine.exe. The engine runs a Verilated C7 SoC with 128 KiB RAM, UART, GPIO input 0x55 and timer. The local rtl snapshot uses a blank default image so the engine can initialize RAM directly. No external project files are read. The diagram is a functional summary. Forwarding labels use source-register comparisons with MEM priority and WB fallback. Dynamic IDs and saved EX words track instructions through MEM/WB. The load-use, flush, redirect and write-enable signals are sampled from RTL.

Run runtime\python.exe -B tests\verify.py after first launch for regression tests. Developers can rebuild the riscVisualizer engine with simulator/rebuild.ps1 in PowerShell 7 with MSYS2 UCRT64 GCC and Verilator 5.054. End users do not need these tools. Python and Tcl/Tk licenses are in bin/python312.zip and the extracted runtime. The Verilator license is included separately.


