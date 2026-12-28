`timescale 1ns/1ps
module cpu_smoke_tb;
`include "checks.vh"
reg clk=0,reset=0;
CPU dut(.clk(clk), .reset(reset));
task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
initial begin
    reset=1; #1; tick; reset=0;
    // Count rising edges after reset. Sample after nonblocking updates.
    tick;
    `CHECK_EQ(dut.pcF,32'd4) `CHECK_EQ(dut.pcD,32'd0)
    `CHECK_EQ({dut.validD,dut.validE,dut.validM,dut.validW},4'b1000)
    repeat(3) tick;
    // ADD x3 reads x1 from WB and x2 from MEM simultaneously.
    `CHECK_EQ(dut.pcE,32'h08)
    `CHECK_EQ(dut.operandAE,32'd5) `CHECK_EQ(dut.operandBE,32'd10)
    `CHECK_EQ(dut.aluResultE,32'd15)
    tick;
    `CHECK_EQ(dut.storeDataE,32'd15)
    tick;
    // LW x4 in EX blocks BEQ in ID for exactly one cycle.
    `CHECK_EQ(dut.pcF,32'h18) `CHECK_EQ(dut.pcD,32'h14) `CHECK_EQ(dut.pcE,32'h10)
    `CHECK_EQ({dut.pcWrite,dut.ifIdWrite,dut.flushD,dut.flushE},4'b0001)
    tick;
    `CHECK_EQ(dut.pcF,32'h18) `CHECK_EQ(dut.pcD,32'h14)
    `CHECK_EQ(dut.validE,1'b0) `CHECK_EQ(dut.memReadM,1'b1)
    `CHECK_EQ({dut.pcWrite,dut.ifIdWrite,dut.flushD,dut.flushE},4'b1100)
    tick;
    `CHECK_EQ(dut.pcE,32'h14) `CHECK_EQ(dut.operandBE,32'd15)
    `CHECK_EQ(dut.redirectE,1'b1) `CHECK_EQ(dut.targetE,32'h1c)
    `CHECK_EQ({dut.flushD,dut.flushE},2'b11)
    tick;
    `CHECK_EQ(dut.pcF,32'h1c) `CHECK_EQ({dut.validD,dut.validE},2'b00)
    repeat(2) tick;
    `CHECK_EQ(dut.pcE,32'h1c) `CHECK_EQ(dut.targetE,32'h24)
    tick;
    `CHECK_EQ(dut.pcF,32'h24) `CHECK_EQ({dut.validD,dut.validE},2'b00)
    repeat(3) tick;
    `CHECK_EQ(dut.pcE,32'h28) `CHECK_EQ(dut.redirectE,1'b1)
    `CHECK_EQ(dut.targetE,32'h28)
    repeat(3) tick;
    `CHECK_EQ(dut.pcE,32'h28) `CHECK_EQ(dut.redirectE,1'b1)
    `CHECK_EQ(dut.rf.RegArray[1],32'd5) `CHECK_EQ(dut.rf.RegArray[2],32'd10)
    `CHECK_EQ(dut.rf.RegArray[3],32'd15) `CHECK_EQ(dut.rf.RegArray[4],32'd15)
    `CHECK_EQ(dut.rf.RegArray[5],32'd0) `CHECK_EQ(dut.rf.RegArray[6],32'd32)
    `CHECK_EQ(dut.rf.RegArray[7],32'd0) `CHECK_EQ(dut.rf.RegArray[8],32'd21)
    `CHECK_EQ(dut.lsu_inst.dmem.RAM[0],32'd15)
    $display("PASS cpu_smoke_tb: %0d checks",checks); $finish;
end
endmodule
