# C7 performance • five matched RTL experiments

**All 10 runs passed.** The results were identical on a second run with Icarus Verilog 13.0. The tests used the [single-cycle CPU](../../Hardware/Single_cycle_RTL/cpu.v) and [pipelined CPU](../../Hardware/PipeLined_RTL/cpu.v) directly, without the SoC or MiniOS.

Run `python benchmarks/comparison/run.py` from the repository root with Icarus Verilog on PATH. The [testbench](comparison_tb.v) checks registers, memory and counters for all ten runs. FPGA timing below is from the original project and requires a separate synthesis flow.

## Discussion notes

Both standalone CPUs executed each image successfully. A dependent chain of 60 arithmetic operations cost the same 65 pipeline cycles as independent arithmetic. The processor sustained one arithmetic result per cycle once full. For the sum, moving an independent decrement between the load and ADD removed all 256 stalls. Both runs retired 1,283 instructions and returned 32,896. With the same pipeline clock, 2,053 → 1,797 cycles means 12.47% less time and 14.25% higher throughput.

| Workload | Retired | Single cycles | Pipeline cycles | Pipeline CPI | Pipeline IPC | Load stalls | Taken branches |
|---|---:|---:|---:|---:|---:|---:|---:|
| Independent ADDI | 61 | 61 | 65 | 1.066 | 0.938 | 0 | 0 |
| Dependent ADDI chain | 61 | 61 | 65 | 1.066 | 0.938 | 0 | 0 |
| Branch countdown | 514 | 514 | 1,028 | 2.000 | 0.500 | 0 | 255 |
| Sum with immediate load use | 1,283 | 1,283 | 2,053 | 1.600 | 0.625 | 256 | 255 |
| Sum with scheduled decrement | 1,283 | 1,283 | 1,797 | 1.401 | 0.714 | 0 | 255 |

The single-cycle design has CPI and IPC of 1 by construction. Both cores take the same branches. Only the pipeline discards younger instructions. For these workloads the measured pipeline cycles equal retired instructions + 4 fill cycles + load stalls + 2 × taken branches. For example, 1,283 + 4 + 256 + 510 = 2,053. Scheduling removes the load stalls, leaving branch redirects as the largest remaining overhead.

## Industry reference

The [OpenHW Group CV32E40P manual, v1.8.3, Hazards and Table 63](https://docs.openhwgroup.org/projects/cv32e40p-user-manual/en/latest/pipeline.html) gives these reference costs for integer operations with no extra instruction or data memory waits. The reference processor has four stages. C7 has five. Only compare penalties for the listed cases.

| Additional cycles | Measured C7 pipeline | Published CV32E40P |
|---|---:|---:|
| Immediately use a preceding integer ALU result | 0 | 0 |
| Immediately use loaded data | 1 | 1 |
| Word-aligned taken conditional branch versus fall-through | 2 | 2 |

The first comparison uses matched ALU streams. The second divides the difference between sum variants by 256. The third subtracts the base 514 instructions and four startup cycles from 1,028 and divides by 255 taken branches. The reference values are from documentation. We did not run the CV32E40P. These matching costs do not establish the same overall throughput, clock speed, silicon area, power or ISA certification.

The standalone instruction memories hold 64 words each (256 bytes). This suite uses custom RV32I microbenchmarks. A valid [EEMBC CoreMark](https://github.com/eembc/coremark#run-rules) result would require a larger program memory, a benchmark port and compliance with its timed run and validation rules. No CoreMark score is claimed.

## Clock period and execution time

**The pipeline met the 50 MHz target in all three runs.** The single-cycle core missed it in all three. The median pipeline cycle was **55.6% shorter**, giving the pipeline an estimated clock frequency **2.25×** that of the single-cycle core. That clock advantage translates into different speedups for different workloads.

### FPGA timing estimates

Both standalone cores target the same Lattice ECP5-25K (CABGA381, speed grade 6). The three pairs use the default nextpnr router with identical settings and matching seeds. Periods include routing delays on the longest internal rising-edge to rising-edge path. Fmax is the reciprocal of that period. These are static timing estimates for the specified FPGA, not measurements on a physical board.

| Seed | Single-cycle period | Single-cycle Fmax | Pipeline period | Pipeline Fmax |
|---|---:|---:|---:|---:|
| 1 | 37.465 ns | 26.69 MHz | 17.111 ns | 58.44 MHz |
| 2 | 38.569 ns | 25.93 MHz | 16.155 ns | 61.90 MHz |
| 3 | 38.755 ns | 25.80 MHz | 18.891 ns | 52.94 MHz |
| **Median** | 38.569 ns | 25.93 MHz | 17.111 ns | 58.44 MHz |

The slowest pipeline layout still cleared the 20 ns target by 1.109 ns. As a separate sensitivity check, rerouting seed 1 with router2 gave 47.095 ns for the single-cycle core and 19.619 ns for the pipeline. This extra pair is excluded from the three-seed medians to keep the routing algorithm consistent.

### Five workloads at the median routed periods

Multiply measured RTL cycles by 38.569 ns for the single-cycle core and 17.111 ns for the pipeline. These projections assume each core runs at its median estimated limit without extra timing margin. The last column shows how speedup varies when calculated separately for each matched seed.

| Workload | Single-cycle time | Pipeline time | Speedup | Time saved | Paired speedup range |
|---|---:|---:|---:|---:|---:|
| Independent ADDI | 2.35 µs | 1.11 µs | 2.12× | 52.7% | 1.93–2.24× |
| Dependent ADDI chain | 2.35 µs | 1.11 µs | 2.12× | 52.7% | 1.93–2.24× |
| Branch countdown | 19.82 µs | 17.59 µs | 1.13× | 11.3% | 1.03–1.19× |
| Sum with immediate load use | 49.48 µs | 35.13 µs | 1.41× | 29.0% | 1.28–1.49× |
| Sum with scheduled decrement | 49.48 µs | 30.75 µs | 1.61× | 37.9% | 1.46–1.70× |

**Example for the discussion.** The scheduled sum takes 1,797 clocks on the pipeline versus 1,283 on the single-cycle core. The pipeline needs a clock ratio above 1.401× to win. At the median estimated ratio of 2.25×, its projected time falls from **49.48 µs to 30.75 µs**. That is **1.61× faster** or **37.9% less time**. At equal clock frequencies the single-cycle core wins all five tests.

### Fixed-clock comparison at 25 MHz and 50 MHz

For a practical 2× clock example, use **25 MHz (40 ns)** for the single-cycle core and **50 MHz (20 ns)** for the pipeline. All three default-router pairs support these selected frequencies in the internal timing model. These projections use additional clock margin compared with the median-limit table above.

| Workload | Single-cycle time | Pipeline time | Speedup | Time saved |
|---|---:|---:|---:|---:|
| Independent ADDI | 2.44 µs | 1.30 µs | 1.88× | 46.7% |
| Dependent ADDI chain | 2.44 µs | 1.30 µs | 1.88× | 46.7% |
| Branch countdown | 20.56 µs | 20.56 µs | 1.00× | 0.0% |
| Sum with immediate load use | 51.32 µs | 41.06 µs | 1.25× | 20.0% |
| Sum with scheduled decrement | 51.32 µs | 35.94 µs | 1.43× | 30.0% |

- Clock period (ns) = 1,000 / frequency (MHz).
- Execution time (µs) = measured cycles × selected clock period (ns) / 1,000.
- Speedup = single-cycle time / pipeline time. Time saved = 1 − pipeline time / single-cycle time.

The branch countdown illustrates the limit. It needs exactly twice as many pipeline cycles, so halving the period only brings it to a tie. In contrast, the dependent ALU chain needs only four extra cycles because forwarding keeps the pipeline moving.

### How timing was obtained

1. Both CPU top modules expose only clock and reset. In temporary copies, expose each 32-bit writeback result and replace the fixed instruction image with a 64 × 32-bit memory loaded through a synchronous write port while reset is asserted. Keep asynchronous fetch and hold the loader inactive during execution. This keeps the CPU observable and prevents a fixed ROM from specializing the logic to one program.
2. Rerun all ten RTL tests on the instrumented copies. They reproduced the original cycle counts, retirement counts, final writable register values and RAM contents. The repository CPU sources remain unchanged.
3. Synthesize each design with Yosys 0.66 using synth_ecp5 -top CPU. Both final design checks passed. The single-cycle run reported a conflicting driver on x0, resolved to constant zero in synthesis.
4. Place and route with YoWASP nextpnr-ecp5 0.11.1.0.post826, using --25k --package CABGA381 --speed 6 --freq 50 --timing-allow-fail and seeds 1, 2 and 3. The shared 50 MHz target is a search constraint. The single-cycle routes missed that target. The table above uses final routed results, excluding intermediate placement predictions.

The estimates apply to the standalone cores with this memory mapping and instrumentation. External I/O pin locations and board timing were unconstrained. A deployed design needs board-specific timing verification. Pipeline stages shorten the work between clock edges, but register overhead, feedback paths and routing prevent a simple fivefold frequency claim.

## Test method

Each workload used identical machine words on both unmodified cores. The simulation excluded reset and included the final x4 completion instruction. It checked all 31 writable registers, all 1,024 zero-initialized RAM words, instruction counts and taken branches against expected results.

| Workload | Instruction sequence | Expected result |
|---|---|---|
| Independent arithmetic | Write immediates 1 through 60 in rotation to x5–x24 | x5–x24 contain 41 through 60 |
| Dependent arithmetic | Accumulate immediates 1 through 60 into x5 | x5 = 1,830 |
| Branch countdown | Start x1 at 256, decrement and branch while nonzero | x1 = 0 after 256 iterations |
| Original sum | Store, load, add, decrement, branch | x2 = 32,896 |
| Scheduled sum | Store, load, decrement, add, branch | x2 = 32,896 |

The single-cycle core retires one instruction per active clock. Pipeline retirement was counted using validW and stalls using disabled PC writes. NOP padding prevented a speculative jump after the completion marker. The existing [sum testbench](../core_tb.v) places a self-jump there, which explains why its counter reports one additional redirect.

These are targeted experiments. They do not estimate an average application workload.

