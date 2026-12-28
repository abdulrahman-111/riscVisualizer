# Wiring the five-stage CPU

Use F, D, E, M and W suffixes for fetch, decode, execute, memory and writeback.
All stage registers sample on the rising edge. Reset is asynchronous and active high.
A cleared valid bit marks a bubble. The current ROM and RAM have combinational reads.
There is no memory wait signal or branch prediction. Sequential fetch continues until
a taken branch or jump redirects the PC in EX.

## 1. Fetch and IF/ID

Start with module CPU and inputs clk and reset. Use the following connections.

| Instance | Inputs | Outputs |
|---|---|---|
| pC | clk, reset, PCWrite=pcWrite, TargetPC=targetE, redirect=redirectE | PC=pcF, PCplus_four=pc4F |
| imem | pc=pcF | instruction=instrF |
| if_id | clk, reset, enable=ifIdWrite, flush=flushD, validF=1, pcF, pc4F, instrF | validD, pcD, pc4D, instrD |

For a fetch-only experiment drive pcWrite and ifIdWrite high, flushD and redirectE low,
and targetE to zero. Remove these temporary drivers before connecting EX and hazards.
After reset, the first rising edge should give pcF=4, pcD=0, pc4D=4,
instrD=0x00500093 and validD=1. On the next edge pcF=8 and pcD=4.

Run `do C7-Questa.do fetch_tb` from testbenches in Questa. The bench assembles
these components directly and drives simulated EX inputs. It does not instantiate CPU.
It is a reference for the expected timing while you build your own top level.

## 2. Decode and ID/EX

- Extract opcodeD [6:0], rdD [11:7], funct3D [14:12], rs1D [19:15],
  rs2D [24:20] and funct7D [31:25] from instrD.
- Use control_unit and ImmGen in D. Connect ImmOut to immD. Decode ALUcontrol
  in D too. For ADDI (opcode 0x13 and funct3 0), pass zero to the decoder's
  Funct7 input. This prevents an immediate such as 1024 from selecting SUB.
- RegisterFile reads RA=rs1D and RB=rs2D into data1D and data2D.
  Its write inputs come from W only. The WB-to-ID bypass is internal.
- Connect all D inputs in id_ex.v, including validD and pc4D. Use flushE for flush.
  Pass control bits along with the instruction that produced them.
- Connect hazard_detection_unit to the D indices and opcode, validD, validE,
  memReadE, rdE and redirectE. Its outputs drive pcWrite, ifIdWrite, flushD and flushE.

## 3. Execute and EX/MEM

Use forwarding_unit to obtain operandAE and operandBE. The unit selects the newest
available value from M or W before the ALU input muxes. Feed both forwarded operands
directly into BranchUnit with funct3E. For the ALU use the following equations.

```verilog
srcAE = (aluASrcE == 1) ? pcE : (aluASrcE == 2) ? 32'b0 : operandAE;
srcBE = aluSrcE ? immE : operandBE;
storeDataE = operandBE;
redirectE = validE && (jumpE || (branchE && branchResultE));
targetE = jalrE ? {aluResultE[31:1], 1'b0} : pcE + immE;
```

Use aluControlE for alu_op. Pass the EX results into ex_mem even on redirect.
The redirecting JAL/JALR must still write its link register. Only younger
instructions in F and D are discarded.

## 4. Memory and writeback

Use aluResultM for LSU.Address, storeDataM for WriteData and funct3M for funct3.
Gate each memory enable with validM and !reset. Connect ReadData to readDataM.
Capture the M-stage outputs in mem_wb. Use the W-stage mux below.

```verilog
resultW = (resultSrcW == 1) ? readDataW :
          (resultSrcW == 2) ? pc4W : aluResultW;
```

Wire resultW to RegisterFile.Data and forwarding_unit.resultW. Wire rdW to RW
and use validW && regWriteW && !reset for the register file write enable.

## Timing checks

| Event | PC | IF/ID | ID/EX | EX/MEM and MEM/WB |
|---|---|---|---|---|
| Normal | Advance | Capture | Capture | Capture |
| Load in E needed by D | Hold | Hold | Clear | Capture |
| Redirect in E | Target | Clear | Clear | Capture |

A stall lets the load advance. One cycle later the dependent instruction can enter
EX and use the WB result. A store can depend on a load through either its address
or its data. The hazard unit checks both.

## CPU simulation in Questa

From the pipeline testbenches directory, save the full script path before running.
The script switches to the pipeline build folder to isolate simulation outputs.

```tcl
set simfile [file normalize C7-Questa.do]
do $simfile
quit -sim
do $simfile cpu_tb
quit -sim
do $simfile all
```

The default cpu_smoke_tb runs test.hex. In Forwarding, inspect the ADD at
pcE=0x08. In Hazards, look for loadUse when pcE=0x10 and pcD=0x14.
Fetch and Decode hold for one cycle. When the BEQ resolves at pcE=0x14,
flushD and flushE clear both younger instructions. The JAL at pcE=0x28
redirects to itself even as pcF speculatively advances.

cpu_tb injects programs into the ROM to test arithmetic, branches, links,
memory, dependencies and reset. Both CPU tests use the grouped Wave view.
The all option runs each local bench and closes its simulation.
