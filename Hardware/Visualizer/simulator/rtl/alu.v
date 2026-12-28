// C7 tutorial: combinational ALU, based on Logisim/ALU.circ.
// Verilog-2001 syntax. No clock: this block does not store state.
module alu (
    input  wire [31:0] op1,       // Logisim OP1: first operand
    input  wire [31:0] op2,       // Logisim OP2: second operand
    input  wire [3:0]  alu_op,    // Logisim OP: mux selection
    output reg  [31:0] result,   // Logisim Output
    output wire        zero      // Logisim Zero
);

    // Local names for the existing Logisim multiplexer input numbers.
    // These are internal control codes, NOT RISC-V instruction opcodes.
    localparam [3:0] ALU_AND  = 4'h0,
                     ALU_OR   = 4'h1,
                     ALU_ADD  = 4'h2,
                     ALU_SUB  = 4'h6,
                     ALU_SLT  = 4'h7,
                     ALU_XOR  = 4'h8,
                     ALU_SLTU = 4'h9,
                     ALU_SRA  = 4'ha,
                     ALU_SRL  = 4'he,
                     ALU_SLL  = 4'hf;

    // Reevaluate whenever a signal read inside this block changes.
    // Blocking (=) assignments describe combinational calculations here.
    always @(*) begin
        case (alu_op)
            ALU_AND:  result = op1 & op2;
            ALU_OR:   result = op1 | op2;
            ALU_ADD:  result = op1 + op2;
            ALU_SUB:  result = op1 - op2;
            ALU_SLT:  result = ($signed(op1) < $signed(op2))
                              ? 32'd1 : 32'd0;
            ALU_XOR:  result = op1 ^ op2;
            ALU_SLTU: result = (op1 < op2) ? 32'd1 : 32'd0;
            ALU_SRA:  result = $signed(op1) >>> op2[4:0];
            ALU_SRL:  result = op1 >> op2[4:0];
            ALU_SLL:  result = op1 << op2[4:0];
            // Defined fallback for unused control codes. The Logisim mux
            // has unconnected inputs at these codes; don't rely on them.
            default:  result = 32'd0;
        endcase
    end

    // Continuous assignment: another piece of concurrent hardware.
    assign zero = (result == 32'd0);

endmodule
