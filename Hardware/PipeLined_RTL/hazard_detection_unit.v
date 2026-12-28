// Single-cycle memory. Resolve jumps and taken branches in EX.
module hazard_detection_unit (
    input wire validD,
    input wire [6:0] opcodeD,
    input wire [4:0] rs1D, rs2D,
    input wire validE, memReadE,
    input wire [4:0] rdE,
    input wire redirectE, // already qualified with validE
    output wire pcWrite, ifIdWrite, flushD, flushE
);
    // Immediate fields can overlap register indices. Only compare real sources.
    wire usesBoth = opcodeD == 7'h33 || opcodeD == 7'h23 || opcodeD == 7'h63;
    wire usesA = usesBoth || opcodeD == 7'h13 || opcodeD == 7'h03 || opcodeD == 7'h67;
    wire loadUse = validE && memReadE && rdE != 0 && validD &&
                   ((usesA && rs1D == rdE) || (usesBoth && rs2D == rdE));

    assign pcWrite   = redirectE || !loadUse;
    assign ifIdWrite = pcWrite;
    assign flushD    = redirectE;
    assign flushE    = redirectE || loadUse;
endmodule
