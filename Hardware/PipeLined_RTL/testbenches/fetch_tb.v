`timescale 1ns/1ps
// Exercise the real PC, ROM and IF/ID with a simulated EX-stage producer.
module fetch_tb;
`include "checks.vh"
reg clk=0, reset=0, redirectE=0, memReadE=0;
wire [31:0] pcF, pc4F, instrF, pcD, pc4D, instrD;
wire validD, pcWrite, ifIdWrite, flushD, flushE;

pC pc(.clk(clk), .reset(reset), .PCWrite(pcWrite),
      .redirect(redirectE), .TargetPC(32'h24), .PC(pcF), .PCplus_four(pc4F));
imem rom(.pc(pcF), .instruction(instrF));
if_id dut(.clk(clk), .reset(reset), .enable(ifIdWrite), .flush(flushD),
          .validF(1'b1), .pcF(pcF), .pc4F(pc4F), .instrF(instrF),
          .validD(validD), .pcD(pcD), .pc4D(pc4D), .instrD(instrD));
hazard_detection_unit hazards(
    .validD(validD), .opcodeD(instrD[6:0]), .rs1D(instrD[19:15]), .rs2D(instrD[24:20]),
    .validE(1'b1), .memReadE(memReadE), .rdE(5'd4), .redirectE(redirectE),
    .pcWrite(pcWrite), .ifIdWrite(ifIdWrite), .flushD(flushD), .flushE(flushE));

task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
initial begin
    reset=1; #1; `CHECK_EQ(pcF,32'd0) `CHECK_EQ(validD,1'b0)
    reset=0; tick;
    `CHECK_EQ(pcF,32'd4) `CHECK_EQ(pcD,32'd0) `CHECK_EQ(pc4D,32'd4)
    `CHECK_EQ(validD,1'b1) `CHECK_EQ(instrD,32'h00500093)
    repeat(5) tick;
    // LW x4 at 0x10 is in EX. BEQ using x4 at 0x14 must wait.
    memReadE=1; #1; `CHECK_EQ(flushE,1'b1)
    tick; `CHECK_EQ(pcF,32'h18) `CHECK_EQ(pcD,32'h14) `CHECK_EQ(instrD,32'h00418463)
    memReadE=0; tick; `CHECK_EQ(pcD,32'h18)
    // Inject a redirect to 0x24 and check the wrong path is discarded.
    redirectE=1; tick; `CHECK_EQ(validD,1'b0) `CHECK_EQ(pcF,32'h24)
    redirectE=0; tick; `CHECK_EQ(pcD,32'h24) `CHECK_EQ(instrD,32'h01500413)
    $display("PASS fetch_tb: %0d checks",checks); $finish;
end
endmodule
