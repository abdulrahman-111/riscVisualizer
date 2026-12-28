`timescale 1ns/1ps
module control_unit_tb;
`include "checks.vh"
reg [6:0] opcode;
wire RegWrite, ALUSrc, MemWrite, MemRead, branch, Jump, JALR;
wire [1:0] ALUaSrc, ResultSrc, ALUop;
wire [2:0] ImmSrc;
control_unit dut(.*);
task check;
    input [6:0] op;
    input [15:0] expected;
    begin
        opcode=op; #1;
        `CHECK_EQ({RegWrite,ALUaSrc,ALUSrc,MemWrite,MemRead,ResultSrc,branch,ALUop,Jump,JALR,ImmSrc}, expected)
    end
endtask
initial begin
    // Packed values describe the instruction's complete control contract.
    check(7'h33,{1'b1,2'd0,1'b0,1'b0,1'b0,2'd0,1'b0,2'd2,1'b0,1'b0,3'd0});
    check(7'h13,{1'b1,2'd0,1'b1,1'b0,1'b0,2'd0,1'b0,2'd2,1'b0,1'b0,3'd0});
    check(7'h03,{1'b1,2'd0,1'b1,1'b0,1'b1,2'd1,1'b0,2'd0,1'b0,1'b0,3'd0});
    check(7'h23,{1'b0,2'd0,1'b1,1'b1,1'b0,2'd0,1'b0,2'd0,1'b0,1'b0,3'd1});
    check(7'h63,{1'b0,2'd0,1'b0,1'b0,1'b0,2'd0,1'b1,2'd1,1'b0,1'b0,3'd2});
    check(7'h6f,{1'b1,2'd0,1'b0,1'b0,1'b0,2'd2,1'b0,2'd0,1'b1,1'b0,3'd4});
    check(7'h67,{1'b1,2'd0,1'b1,1'b0,1'b0,2'd2,1'b0,2'd0,1'b1,1'b1,3'd0});
    check(7'h37,{1'b1,2'd2,1'b1,1'b0,1'b0,2'd0,1'b0,2'd0,1'b0,1'b0,3'd3});
    check(7'h17,{1'b1,2'd1,1'b1,1'b0,1'b0,2'd0,1'b0,2'd0,1'b0,1'b0,3'd3});
    opcode=0; #1;
    `CHECK_EQ(RegWrite,1'b0) `CHECK_EQ(MemWrite,1'b0)
    `CHECK_EQ(MemRead,1'b0) `CHECK_EQ(Jump,1'b0) `CHECK_EQ(branch,1'b0)
    $display("PASS control_unit_tb: %0d checks",checks); $finish;
end
endmodule
