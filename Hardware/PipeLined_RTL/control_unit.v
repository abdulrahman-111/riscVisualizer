module control_unit (
    input  wire [6:0] opcode,

    output wire       RegWrite,
    output wire [1:0] ALUaSrc,
    output wire       ALUSrc,
    output wire       MemWrite,
    output wire       MemRead,
    output wire [1:0] ResultSrc,
    output wire       branch,
    output wire [1:0] ALUop,
    output wire       Jump,
    output wire       JALR,
    output wire [2:0] ImmSrc
);


/*
localparam for opcode constants.
reg + always @(*) + case for instruction decoding.
wire + assign for output control-signal equations.
Blocking assignments (=) inside combinational always blocks.
*/


// localparam is for constants, not changing signals
// so we used reg 
// reg — for variables assigned inside procedural blocks  { always blocks }

// A. wire — for continuous combinational connections
// A wire is normally driven by an assign statement or another module's output.


    // Instruction type signals
    reg isR;
    reg isI_alu;
    reg isload;
    reg isStore;
    reg isBranch;
    reg isJalr;
    reg isAuipc;
    reg isJal;
    reg isLui;

    // Opcode constants
    localparam [6:0]
        OP_RTYPE  = 7'h33,
        OP_IALU   = 7'h13,
        OP_LOAD   = 7'h03,
        OP_STORE  = 7'h23,
        OP_BRANCH = 7'h63,
        OP_JALR   = 7'h67,
        OP_AUIPC  = 7'h17,
        OP_JAL    = 7'h6F,
        OP_LUI    = 7'h37;


    always @(*) begin

        isR      = 1'b0;
        isI_alu  = 1'b0;
        isload   = 1'b0;
        isStore  = 1'b0;
        isBranch = 1'b0;
        isJalr   = 1'b0;
        isAuipc  = 1'b0;
        isJal    = 1'b0;
        isLui    = 1'b0;


        case (opcode)
            OP_RTYPE:  isR      = 1'b1;
            OP_IALU:   isI_alu  = 1'b1;
            OP_LOAD:   isload   = 1'b1;
            OP_STORE:  isStore  = 1'b1;
            OP_BRANCH: isBranch = 1'b1;
            OP_JALR:   isJalr   = 1'b1;
            OP_AUIPC:  isAuipc  = 1'b1;
            OP_JAL:    isJal    = 1'b1;
            OP_LUI:    isLui    = 1'b1;
            default: ;
        endcase
    end

 // Control signal generation
    assign MemWrite = isStore;
    assign MemRead  = isload;
    assign JALR     = isJalr;
    assign branch   = isBranch;
    assign Jump     = isJalr || isJal;

assign RegWrite = isJal || isJalr || isAuipc ||
                  isLui || isR || isload || isI_alu;

    assign ALUSrc = isJalr || isAuipc || isLui ||
                    isload || isStore || isI_alu;

    assign ALUaSrc = { isLui, isAuipc } ;

    assign ResultSrc = {
        isJalr || isJal,
        isload
    };

    assign ALUop = {
        isR || isI_alu,
        isBranch
    };

    assign ImmSrc = {
        isJal,
        isAuipc || isBranch || isLui,
        isStore || isAuipc || isLui
    };

endmodule


/* 

reg isR, isload, isStore;

always @(*) begin
    isR     = 1'b0;
    isload  = 1'b0;
    isStore = 1'b0;

    case (opcode)
        7'h33: isR     = 1'b1;
        7'h03: isload  = 1'b1;
        7'h23: isStore = 1'b1;
        default: ;
    endcase
end




wire isR, isload, isStore;

assign isR     = (opcode == 7'h33);
assign isload  = (opcode == 7'h03);
assign isStore = (opcode == 7'h23);


*/