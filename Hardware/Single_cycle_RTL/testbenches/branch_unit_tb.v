`timescale 1ns/1ps
module branch_unit_tb;
`include "checks.vh"
reg [31:0] Data1,Data2;
reg [2:0] BranchSelect;
wire result;
BranchUnit dut(.*);
task check;
    input [2:0] kind;
    input [31:0] a,b;
    input expected;
    begin BranchSelect=kind; Data1=a; Data2=b; #1; `CHECK_EQ(result,expected) end
endtask
initial begin
    check(0,5,5,1); check(0,5,6,0); check(1,5,5,0); check(1,5,6,1);
    check(4,32'hffffffff,1,1); check(4,1,32'hffffffff,0); check(4,5,5,0);
    check(5,32'h80000000,0,0); check(5,5,5,1); check(5,6,5,1);
    check(6,32'hffffffff,1,0); check(6,1,32'hffffffff,1); check(6,5,5,0);
    check(7,32'hffffffff,1,1); check(7,1,32'hffffffff,0); check(7,5,5,1);
    check(2,0,0,0); check(3,0,0,0);
    $display("PASS branch_unit_tb: %0d checks",checks); $finish;
end
endmodule
