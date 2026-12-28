`timescale 1ns/1ps
module cpu_smoke_tb;
`include "checks.vh"
reg clk=0,reset=0;
CPU dut(.clk(clk), .reset(reset));
task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
initial begin
    reset=1; #1; tick; reset=0;
    repeat(20) tick;
    `CHECK_EQ(dut.PC,32'h28)
    `CHECK_EQ(dut.rf.RegArray[1],32'd5) `CHECK_EQ(dut.rf.RegArray[2],32'd10)
    `CHECK_EQ(dut.rf.RegArray[3],32'd15) `CHECK_EQ(dut.rf.RegArray[4],32'd15)
    `CHECK_EQ(dut.rf.RegArray[5],32'd0) `CHECK_EQ(dut.rf.RegArray[6],32'd32)
    `CHECK_EQ(dut.rf.RegArray[7],32'd0) `CHECK_EQ(dut.rf.RegArray[8],32'd21)
    `CHECK_EQ(dut.lsu_inst.dmem.RAM[0],32'd15)
    $display("PASS cpu_smoke_tb: %0d checks",checks); $finish;
end
endmodule
