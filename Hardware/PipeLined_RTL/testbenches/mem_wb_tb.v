`timescale 1ns/1ps
module mem_wb_tb;
`include "checks.vh"
reg clk=0, reset=0;
reg validM;
reg [31:0] pc4M;
reg [31:0] aluResultM;
reg [31:0] readDataM;
reg [4:0] rdM;
reg [1:0] resultSrcM;
reg regWriteM;
wire validW;
wire [31:0] pc4W;
wire [31:0] aluResultW;
wire [31:0] readDataW;
wire [4:0] rdW;
wire [1:0] resultSrcW;
wire regWriteW;
mem_wb dut(.*);
wire [104:0] observed = {validW, pc4W, aluResultW, readDataW, rdW, resultSrcW, regWriteW};
reg [104:0] sample;
task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
initial begin
    reset=1; #1; `CHECK_EQ(observed,105'd0)
    reset=0;
    repeat (8) begin
        sample = {$random, $random, $random, $random};
        sample[104] = 1; // valid
        {validM, pc4M, aluResultM, readDataM, rdM, resultSrcM, regWriteM} = sample;
        tick; `CHECK_EQ(observed,sample)
    end
    validM=0; tick; `CHECK_EQ(observed,105'd0)
    validM=1; tick; `CHECK_EQ(observed,sample)
    reset=1; #1; `CHECK_EQ(observed,105'd0)
    $display("PASS mem_wb_tb: %0d checks",checks); $finish;
end
endmodule
