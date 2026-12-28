`timescale 1ns/1ps
module alu_decoder_tb;
`include "checks.vh"
reg [1:0] AluOP;
reg [2:0] Funct3;
reg [6:0] Funct7;
wire [3:0] ALUcontrol;
integer failures=0;
alu_decoder dut(.*);
task check;
    input [1:0] op;
    input [2:0] f3;
    input [6:0] f7;
    input [3:0] expected;
    begin
        AluOP=op; Funct3=f3; Funct7=f7; #1;
        checks=checks+1;
        if (ALUcontrol !== expected) begin
            failures=failures+1;
            $display("AluOP=%b Funct3=%b Funct7=%b expected=%h actual=%h",
                     op,f3,f7,expected,ALUcontrol);
        end
    end
endtask
initial begin
    check(0,0,0,2); check(1,0,0,6);
    check(2,0,0,2); check(2,0,7'h20,6);
    check(2,1,0,15); check(2,2,0,7); check(2,3,0,9);
    check(2,4,0,8); check(2,5,0,14); check(2,5,7'h20,10);
    check(2,6,0,1); check(2,7,0,0);
    check(2,0,7'h7f,2); // ADDI -1 must not become SUB.
    check(2,2,7'h7f,7); check(2,3,7'h7f,9);
    check(2,4,7'h7f,8); check(2,6,7'h7f,1); check(2,7,7'h7f,0);
    if (failures) $fatal(1,"%0d of %0d decoder cases failed",failures,checks);
    $display("PASS alu_decoder_tb: %0d checks",checks); $finish;
end
endmodule
