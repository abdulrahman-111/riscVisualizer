# Expected final processor state

These are **reference expectations after all 252 groups PASS**, calculated by executing the exact supplied HEX in the independent RV32I interpreter. They are not a claim that the current hardware reached PASS. Assembly is intended to begin at byte address 0, with compressed instructions disabled, as in the supplied HEX. The .asm file is a copy of the package's GNU-style .S source; directives may need adaptation for other assemblers. No external assembler was used for this export.

The PASS instruction is at byte address **000044FC**. With your EX-stage redirects, fetch PC can repeat **000044FC → 00004500 → 00004504 → 000044FC**. The program does not halt; inspect values after the PASS signature has committed and the pipeline has drained into this loop.

## All architectural registers — hexadecimal, 32 bits

| Register | Expected final value | Register | Expected final value |
|---|---|---|---|
| x0 | `00000000` | x16 | `13570010` |
| x1 | `00000000` | x17 | `13570011` |
| x2 | `0000000F` | x18 | `13570012` |
| x3 | `0000002A` | x19 | `13570013` |
| x4 | `00000000` | x20 | `13570014` |
| x5 | `00004479` | x21 | `13570015` |
| x6 | `13570006` | x22 | `13570016` |
| x7 | `13570007` | x23 | `13570017` |
| x8 | `13570008` | x24 | `13570018` |
| x9 | `13570009` | x25 | `13570019` |
| x10 | `00004470` | x26 | `1357001A` |
| x11 | `00004470` | x27 | `1357001B` |
| x12 | `1357000C` | x28 | `000000FC` |
| x13 | `1357000D` | x29 | `0000002A` |
| x14 | `1357000E` | x30 | `0000002A` |
| x15 | `1357000F` | x31 | `600D600D` |

Notes: x28=000000FC means test 252 completed. x29=x30=0000002A are the actual and expected values of the final assertion. x31=600D600D is the PASS status. x5 contains the intentionally odd JALR target; bit 0 is cleared for the actual jump. x10 and x11 contain the final JALR link value. Registers retaining 135700xx are intentional register-test patterns.

## All data-memory words written by this test — hexadecimal values

Memory is little-endian. Byte address and Logisim word index differ: **word index = byte address / 4**. Read these values in data RAM, not instruction ROM.

| Byte address decimal | Byte address hex | RAM word index decimal | RAM word index hex | Expected word |
|---|---|---|---|---|
| 0 | `00000000` | 0 | `000000` | `600D600D` |
| 4 | `00000004` | 1 | `000001` | `000000FC` |
| 8 | `00000008` | 2 | `000002` | `00000000` |
| 12 | `0000000C` | 3 | `000003` | `00000000` |
| 128 | `00000080` | 32 | `000020` | `2468001D` |
| 132 | `00000084` | 33 | `000021` | `2468001E` |
| 136 | `00000088` | 34 | `000022` | `2468001F` |
| 256 | `00000100` | 64 | `000040` | `00000049` |
| 260 | `00000104` | 65 | `000041` | `0000004A` |
| 264 | `00000108` | 66 | `000042` | `00000049` |
| 268 | `0000010C` | 67 | `000043` | `0000012C` |
| 300 | `0000012C` | 75 | `00004B` | `0000012C` |
| 512 | `00000200` | 128 | `000080` | `FF223344` |
| 520 | `00000208` | 130 | `000082` | `FFFF3344` |
| 768 | `00000300` | 192 | `0000C0` | `12345678` |
| 772 | `00000304` | 193 | `0000C1` | `89ABCDEF` |
| 776 | `00000308` | 194 | `0000C2` | `DEADBEEF` |
| 796 | `0000031C` | 199 | `0000C7` | `CAFEBABE` |
| 900 | `00000384` | 225 | `0000E1` | `00000000` |
| 904 | `00000388` | 226 | `0000E2` | `00000011` |

All other data-memory locations are untouched. They remain whatever they contained before the test; they are zero only if RAM was initially zero. No initial RAM clearing is required for the program's self-checks because each tested location is initialized before it is read.

Byte-lane examples: word FF223344 at byte address 512 corresponds to bytes 44,33,22,FF at addresses 512,513,514,515. Word FFFF3344 at address 520 corresponds to bytes 44,33,FF,FF.

## If your run fails

The failure handler intends to write BAD00001 to byte address 0, failing test ID to address 4, actual value to address 8 and expected value to address 12. x28, x29, x30 and x31 carry those same diagnostic roles. Severe control or memory faults can prevent those stores from completing correctly.

The previously executed saved hardware snapshot stopped at test 29: observed register x28=0000001D, x29=2468001F, x30=2468001D, x31=BAD00001. Those are failure-state observations, not the PASS-state expectations above. Later groups were not reached on that run.
