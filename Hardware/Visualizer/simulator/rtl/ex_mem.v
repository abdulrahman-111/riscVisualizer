// E -> M. An invalid entry is a bubble with all controls cleared.
module ex_mem (
    input wire clk, reset,
    input wire validE,
    input wire [31:0] pc4E,
    input wire [31:0] aluResultE,
    input wire [31:0] storeDataE,
    input wire [4:0] rdE,
    input wire [2:0] funct3E,
    input wire memReadE,
    input wire memWriteE,
    input wire [1:0] resultSrcE,
    input wire regWriteE,
    output reg validM,
    output reg [31:0] pc4M,
    output reg [31:0] aluResultM,
    output reg [31:0] storeDataM,
    output reg [4:0] rdM,
    output reg [2:0] funct3M,
    output reg memReadM,
    output reg memWriteM,
    output reg [1:0] resultSrcM,
    output reg regWriteM
);
    task clear_stage;
        begin
            validM <= 1'b0;
            pc4M <= 32'b0;
            aluResultM <= 32'b0;
            storeDataM <= 32'b0;
            rdM <= 5'b0;
            funct3M <= 3'b0;
            memReadM <= 1'b0;
            memWriteM <= 1'b0;
            resultSrcM <= 2'b0;
            regWriteM <= 1'b0;
        end
    endtask

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            clear_stage;
        end else if (!validE) begin
            clear_stage;
        end else begin
            validM <= validE;
            pc4M <= pc4E;
            aluResultM <= aluResultE;
            storeDataM <= storeDataE;
            rdM <= rdE;
            funct3M <= funct3E;
            memReadM <= memReadE;
            memWriteM <= memWriteE;
            resultSrcM <= resultSrcE;
            regWriteM <= regWriteE;
        end
    end
endmodule
