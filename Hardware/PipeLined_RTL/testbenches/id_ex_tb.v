`timescale 1ns/1ps
module id_ex_tb;
`include "checks.vh"
reg clk=0, reset=0;
reg flush=0;
reg validD;
reg [31:0] pcD;
reg [31:0] pc4D;
reg [31:0] data1D;
reg [31:0] data2D;
reg [31:0] immD;
reg [4:0] rs1D;
reg [4:0] rs2D;
reg [4:0] rdD;
reg [2:0] funct3D;
reg [3:0] aluControlD;
reg [1:0] aluASrcD;
reg aluSrcD;
reg branchD;
reg jumpD;
reg jalrD;
reg memReadD;
reg memWriteD;
reg [1:0] resultSrcD;
reg regWriteD;
wire validE;
wire [31:0] pcE;
wire [31:0] pc4E;
wire [31:0] data1E;
wire [31:0] data2E;
wire [31:0] immE;
wire [4:0] rs1E;
wire [4:0] rs2E;
wire [4:0] rdE;
wire [2:0] funct3E;
wire [3:0] aluControlE;
wire [1:0] aluASrcE;
wire aluSrcE;
wire branchE;
wire jumpE;
wire jalrE;
wire memReadE;
wire memWriteE;
wire [1:0] resultSrcE;
wire regWriteE;
id_ex dut(.*);
wire [193:0] observed = {validE, pcE, pc4E, data1E, data2E, immE, rs1E, rs2E, rdE, funct3E, aluControlE, aluASrcE, aluSrcE, branchE, jumpE, jalrE, memReadE, memWriteE, resultSrcE, regWriteE};
reg [193:0] sample;
task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
initial begin
    reset=1; #1; `CHECK_EQ(observed,194'd0)
    reset=0;
    repeat (8) begin
        sample = {$random, $random, $random, $random, $random, $random, $random};
        sample[193] = 1; // valid
        {validD, pcD, pc4D, data1D, data2D, immD, rs1D, rs2D, rdD, funct3D, aluControlD, aluASrcD, aluSrcD, branchD, jumpD, jalrD, memReadD, memWriteD, resultSrcD, regWriteD} = sample;
        tick; `CHECK_EQ(observed,sample)
    end
    validD=0; tick; `CHECK_EQ(observed,194'd0)
    validD=1; tick; `CHECK_EQ(observed,sample)
    flush=1; tick; `CHECK_EQ(observed,194'd0)
    flush=0; tick; `CHECK_EQ(validE,1'b1)
    reset=1; #1; `CHECK_EQ(observed,194'd0)
    $display("PASS id_ex_tb: %0d checks",checks); $finish;
end
endmodule
