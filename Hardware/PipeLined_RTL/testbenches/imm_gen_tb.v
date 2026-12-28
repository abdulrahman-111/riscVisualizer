`timescale 1ns/1ps
module imm_gen_tb;
`include "checks.vh"
reg [31:0] Instruction;
reg [2:0] ImmSrc;
wire [31:0] ImmOut;
ImmGen dut(.*);
task check;
    input [31:0] insn;
    input [2:0] kind;
    input [31:0] expected;
    begin Instruction=insn; ImmSrc=kind; #1; `CHECK_EQ(ImmOut,expected) end
endtask
initial begin
    check(32'h7ff00093,0,32'd2047); check(32'h80000093,0,32'hfffff800);
    check(32'hfff00093,0,32'hffffffff);
    check(32'h00302e23,1,32'd28); check(32'hfe302e23,1,32'hfffffffc);
    check(32'h00418463,2,32'd8); check(32'hfe000ee3,2,32'hfffffffc);
    check(32'h80000063,2,32'hfffff000); check(32'h7e000fe3,2,32'd4094);
    check(32'habcde037,3,32'habcde000);
    check(32'h0080036f,4,32'd8); check(32'hffdff06f,4,32'hfffffffc);
    check(32'h8000006f,4,32'hfff00000); check(32'h7ffff06f,4,32'h000ffffe);
    check(32'hffffffff,7,32'd0);
    $display("PASS imm_gen_tb: %0d checks",checks); $finish;
end
endmodule
