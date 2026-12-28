`timescale 1ns/1ps
module load_unit_tb;
`include "checks.vh"
reg [31:0] W=32'h80ff7f01;
reg [2:0] funct3;
reg [1:0] sel;
wire [31:0] W_out;
LoadUnit dut(.*);
task check;
    input [2:0] f;
    input [1:0] s;
    input [31:0] expected;
    begin funct3=f; sel=s; #1; `CHECK_EQ(W_out,expected) end
endtask
initial begin
    check(0,0,32'h1); check(0,1,32'h7f); check(0,2,32'hffffffff); check(0,3,32'hffffff80);
    check(4,0,32'h1); check(4,1,32'h7f); check(4,2,32'hff); check(4,3,32'h80);
    check(1,0,32'h7f01); check(1,2,32'hffff80ff);
    check(5,0,32'h7f01); check(5,2,32'h80ff); check(2,0,32'h80ff7f01);
    $display("PASS load_unit_tb: %0d checks",checks); $finish;
end
endmodule
