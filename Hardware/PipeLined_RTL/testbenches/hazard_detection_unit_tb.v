`timescale 1ns/1ps
module hazard_detection_unit_tb;
`include "checks.vh"
reg validD=1, validE=1, memReadE=1, redirectE=0;
reg [6:0] opcodeD;
reg [4:0] rs1D=2, rs2D=5, rdE=5;
wire pcWrite, ifIdWrite, flushD, flushE;
hazard_detection_unit dut(.*);
task check;
    input [6:0] op;
    input [3:0] expected;
    begin
        opcodeD=op; #1;
        `CHECK_EQ({pcWrite,ifIdWrite,flushD,flushE},expected)
    end
endtask
localparam GO=4'b1100, STALL=4'b0001, REDIRECT=4'b1111;
initial begin
    // Only rs2 matches. I-type immediates must not trigger a stall.
    check(7'h33,STALL); check(7'h23,STALL); check(7'h63,STALL);
    check(7'h13,GO); check(7'h03,GO); check(7'h67,GO);
    rs1D=5; rs2D=2;
    check(7'h13,STALL); check(7'h03,STALL); check(7'h67,STALL);
    check(7'h23,STALL); check(7'h63,STALL); check(7'h33,STALL);
    check(7'h37,GO); check(7'h17,GO); check(7'h6f,GO);
    redirectE=1; check(7'h33,REDIRECT);
    redirectE=0; validD=0; check(7'h33,GO);
    validD=1; validE=0; check(7'h33,GO);
    validE=1; memReadE=0; check(7'h33,GO);
    memReadE=1; rdE=0; rs1D=0; check(7'h33,GO);
    rdE=3; check(7'h33,GO);
    $display("PASS hazard_detection_unit_tb: %0d checks",checks); $finish;
end
endmodule
