// D -> E. An invalid entry is a bubble with all controls cleared.
module id_ex (
    input wire clk, reset,
    input wire flush,
    input wire validD,
    input wire [31:0] pcD,
    input wire [31:0] pc4D,
    input wire [31:0] data1D,
    input wire [31:0] data2D,
    input wire [31:0] immD,
    input wire [4:0] rs1D,
    input wire [4:0] rs2D,
    input wire [4:0] rdD,
    input wire [2:0] funct3D,
    input wire [3:0] aluControlD,
    input wire [1:0] aluASrcD,
    input wire aluSrcD,
    input wire branchD,
    input wire jumpD,
    input wire jalrD,
    input wire memReadD,
    input wire memWriteD,
    input wire [1:0] resultSrcD,
    input wire regWriteD,
    output reg validE,
    output reg [31:0] pcE,
    output reg [31:0] pc4E,
    output reg [31:0] data1E,
    output reg [31:0] data2E,
    output reg [31:0] immE,
    output reg [4:0] rs1E,
    output reg [4:0] rs2E,
    output reg [4:0] rdE,
    output reg [2:0] funct3E,
    output reg [3:0] aluControlE,
    output reg [1:0] aluASrcE,
    output reg aluSrcE,
    output reg branchE,
    output reg jumpE,
    output reg jalrE,
    output reg memReadE,
    output reg memWriteE,
    output reg [1:0] resultSrcE,
    output reg regWriteE
);
    task clear_stage;
        begin
            validE <= 1'b0;
            pcE <= 32'b0;
            pc4E <= 32'b0;
            data1E <= 32'b0;
            data2E <= 32'b0;
            immE <= 32'b0;
            rs1E <= 5'b0;
            rs2E <= 5'b0;
            rdE <= 5'b0;
            funct3E <= 3'b0;
            aluControlE <= 4'b0;
            aluASrcE <= 2'b0;
            aluSrcE <= 1'b0;
            branchE <= 1'b0;
            jumpE <= 1'b0;
            jalrE <= 1'b0;
            memReadE <= 1'b0;
            memWriteE <= 1'b0;
            resultSrcE <= 2'b0;
            regWriteE <= 1'b0;
        end
    endtask

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            clear_stage;
        end else if (flush || !validD) begin
            clear_stage;
        end else begin
            validE <= validD;
            pcE <= pcD;
            pc4E <= pc4D;
            data1E <= data1D;
            data2E <= data2D;
            immE <= immD;
            rs1E <= rs1D;
            rs2E <= rs2D;
            rdE <= rdD;
            funct3E <= funct3D;
            aluControlE <= aluControlD;
            aluASrcE <= aluASrcD;
            aluSrcE <= aluSrcD;
            branchE <= branchD;
            jumpE <= jumpD;
            jalrE <= jalrD;
            memReadE <= memReadD;
            memWriteE <= memWriteD;
            resultSrcE <= resultSrcD;
            regWriteE <= regWriteD;
        end
    end
endmodule
