`timescale 1ns/1ps
module forwarding_unit_tb;
`include "checks.vh"
reg [4:0] rs1E=1,rs2E=2,rdM=1,rdW=2;
reg [31:0] data1E=11,data2E=22,aluResultM=33,pc4M=44,resultW=55;
reg validM=1,regWriteM=1,memReadM=0,validW=1,regWriteW=1;
reg [1:0] resultSrcM=0;
wire [31:0] operandAE,operandBE;
forwarding_unit dut(.*);
task check;
    input [31:0] a,b;
    begin #1; `CHECK_EQ(operandAE,a) `CHECK_EQ(operandBE,b) end
endtask
initial begin
    check(33,55);
    rdM=2; rdW=1; check(55,33);
    rdW=2; check(11,33); // MEM wins over WB
    rs1E=2; resultSrcM=2; check(44,44);
    memReadM=1; resultSrcM=1; check(11,22);
    validM=0; check(55,55);
    regWriteW=0; check(11,22);
    validW=0; regWriteW=1; check(11,22);
    validM=1; memReadM=0; regWriteM=0; check(11,22);
    regWriteM=1; validW=1; rs1E=0; rs2E=0; rdM=0; rdW=0; check(0,0);
    $display("PASS forwarding_unit_tb: %0d checks",checks); $finish;
end
endmodule
