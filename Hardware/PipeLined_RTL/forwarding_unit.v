// Forward before ALU source selection. Also feed these values to the
// branch comparator and use operandBE as the store payload.
module forwarding_unit (
    input wire [4:0] rs1E, rs2E,
    input wire [31:0] data1E, data2E,
    input wire validM, regWriteM, memReadM,
    input wire [4:0] rdM,
    input wire [1:0] resultSrcM,
    input wire [31:0] aluResultM, pc4M,
    input wire validW, regWriteW,
    input wire [4:0] rdW,
    input wire [31:0] resultW,
    output wire [31:0] operandAE, operandBE
);
    wire writesM = validM && regWriteM && rdM != 0;
    wire writesW = validW && regWriteW && rdW != 0;
    wire [31:0] resultM = (resultSrcM == 2'b10) ? pc4M : aluResultM;

    // The newest writer wins. A matching load in MEM must have stalled
    // the consumer in ID, so never forward its address or an older WB value.
    assign operandAE = (rs1E == 0) ? 0 :
                       (writesM && rdM == rs1E) ? (memReadM ? data1E : resultM) :
                       (writesW && rdW == rs1E) ? resultW : data1E;
    assign operandBE = (rs2E == 0) ? 0 :
                       (writesM && rdM == rs2E) ? (memReadM ? data2E : resultM) :
                       (writesW && rdW == rs2E) ? resultW : data2E;
endmodule
