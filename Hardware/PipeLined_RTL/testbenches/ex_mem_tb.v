`timescale 1ns/1ps
module ex_mem_tb;
`include "checks.vh"
reg clk=0, reset=0;
reg validE;
reg [31:0] pc4E;
reg [31:0] aluResultE;
reg [31:0] storeDataE;
reg [4:0] rdE;
reg [2:0] funct3E;
reg memReadE;
reg memWriteE;
reg [1:0] resultSrcE;
reg regWriteE;
wire validM;
wire [31:0] pc4M;
wire [31:0] aluResultM;
wire [31:0] storeDataM;
wire [4:0] rdM;
wire [2:0] funct3M;
wire memReadM;
wire memWriteM;
wire [1:0] resultSrcM;
wire regWriteM;
ex_mem dut(.*);
wire [109:0] observed = {validM, pc4M, aluResultM, storeDataM, rdM, funct3M, memReadM, memWriteM, resultSrcM, regWriteM};
reg [109:0] sample;
task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
initial begin
    reset=1; #1; `CHECK_EQ(observed,110'd0)
    reset=0;
    repeat (8) begin
        sample = {$random, $random, $random, $random};
        sample[109] = 1; // valid
        {validE, pc4E, aluResultE, storeDataE, rdE, funct3E, memReadE, memWriteE, resultSrcE, regWriteE} = sample;
        tick; `CHECK_EQ(observed,sample)
    end
    validE=0; tick; `CHECK_EQ(observed,110'd0)
    validE=1; tick; `CHECK_EQ(observed,sample)
    reset=1; #1; `CHECK_EQ(observed,110'd0)
    $display("PASS ex_mem_tb: %0d checks",checks); $finish;
end
endmodule
