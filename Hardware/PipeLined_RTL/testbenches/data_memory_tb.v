`timescale 1ns/1ps
module data_memory_tb;
`include "checks.vh"
reg clk=0,MemRead,MemWrite;
reg [31:0] Address=0,WriteData=0;
wire [31:0] ReadData;
DataMemory dut(.*);
task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
initial begin
    MemRead=0; MemWrite=0; #1; `CHECK_EQ(ReadData,32'd0)
    MemWrite=1; WriteData=32'h11223344; tick;
    MemWrite=0; MemRead=1; #1; `CHECK_EQ(ReadData,32'h11223344)
    MemRead=0; WriteData=32'hffffffff; tick;
    `CHECK_EQ(ReadData,32'd0)
    MemWrite=1; #1; `CHECK_EQ(ReadData,32'h11223344) // Old word for subword stores.
    Address=4092; WriteData=32'habcdef01; tick;
    MemWrite=0; MemRead=1; #1; `CHECK_EQ(ReadData,32'habcdef01)
    Address=0; #1; `CHECK_EQ(ReadData,32'h11223344)
    $display("PASS data_memory_tb: %0d checks",checks); $finish;
end
endmodule
