`timescale 1ns/1ps
module lsu_tb;
`include "checks.vh"
reg clk=0,MemRead=0,MemWrite=0;
reg [2:0] funct3=2;
reg [31:0] Address=0,WriteData=0;
wire [31:0] ReadData;
LSU dut(.*);
task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
task store;
    input [31:0] addr,data;
    input [2:0] f;
    begin Address=addr; WriteData=data; funct3=f; MemRead=0; MemWrite=1; tick; MemWrite=0; end
endtask
task load;
    input [31:0] addr;
    input [2:0] f;
    input [31:0] expected;
    begin Address=addr; funct3=f; MemWrite=0; MemRead=1; #1; `CHECK_EQ(ReadData,expected) MemRead=0; end
endtask
initial begin
    store(0,32'h11223344,2); store(1,32'h80,0);
    load(0,2,32'h11228044); load(1,0,32'hffffff80); load(1,4,32'h80);
    store(2,32'hff01,1); load(0,2,32'hff018044);
    load(2,1,32'hffffff01); load(2,5,32'hff01);
    store(4092,32'h12345678,2); load(4092,2,32'h12345678);
    load(0,2,32'hff018044); // Last-word store preserved word zero.
    $display("PASS lsu_tb: %0d checks",checks); $finish;
end
endmodule
