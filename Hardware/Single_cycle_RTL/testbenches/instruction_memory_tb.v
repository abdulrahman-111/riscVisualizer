`timescale 1ns/1ps
module instruction_memory_tb;
`include "checks.vh"
reg [31:0] pc=0;
wire [31:0] instruction;
imem dut(.*);
initial begin
    pc=0; #1; `CHECK_EQ(instruction,32'h00500093)
    pc=4; #1; `CHECK_EQ(instruction,32'h00a00113)
    pc=8; #1; `CHECK_EQ(instruction,32'h002081b3)
    pc=12; #1; `CHECK_EQ(instruction,32'h00302023)
    pc=16; #1; `CHECK_EQ(instruction,32'h00002203)
    pc=20; #1; `CHECK_EQ(instruction,32'h00418463)
    pc=24; #1; `CHECK_EQ(instruction,32'h06300293)
    pc=28; #1; `CHECK_EQ(instruction,32'h0080036f)
    pc=32; #1; `CHECK_EQ(instruction,32'h04d00393)
    pc=36; #1; `CHECK_EQ(instruction,32'h01500413)
    pc=40; #1; `CHECK_EQ(instruction,32'h0000006f)
    $display("PASS instruction_memory_tb: %0d checks",checks); $finish;
end
endmodule
