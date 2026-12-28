`timescale 1ns/1ps
module pc_tb;
`include "checks.vh"
reg clk=0, reset=0, redirect=0, PCWrite=1;
reg [31:0] TargetPC=0;
wire [31:0] PC, PCplus_four;
pC dut(.*);
task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
initial begin
    reset=1; #1; `CHECK_EQ(PC,32'd0) reset=0;
    tick; `CHECK_EQ(PC,32'd4) `CHECK_EQ(PCplus_four,32'd8)
    PCWrite=0; tick; `CHECK_EQ(PC,32'd4)
    redirect=1; TargetPC=32'h80; tick; `CHECK_EQ(PC,32'd4)
    PCWrite=1; tick; `CHECK_EQ(PC,32'h80)
    TargetPC=32'hffff_fffc; tick; `CHECK_EQ(PCplus_four,32'd0)
    redirect=0; tick; `CHECK_EQ(PC,32'd0)
    reset=1; #1; `CHECK_EQ(PC,32'd0)
    $display("PASS pc_tb: %0d checks",checks); $finish;
end
endmodule
