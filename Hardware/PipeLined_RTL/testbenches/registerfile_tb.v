`timescale 1ns/1ps
module registerfile_tb;
`include "checks.vh"
reg clk=0,reset=0,RegWrite=0;
reg [31:0] Data=0;
reg [4:0] RW=0,RA=0,RB=0;
wire [31:0] rs1,rs2;
integer i;
RegisterFile dut(.*);
task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
initial begin
    reset=1; #1; reset=0;
    for(i=0;i<32;i=i+1) begin RA=i; RB=31-i; #1; `CHECK_EQ(rs1,32'd0) `CHECK_EQ(rs2,32'd0) end
    for(i=1;i<32;i=i+1) begin
        RW=i; Data=32'h8000_0000+i; RegWrite=1; tick;
        RA=i; RB=i; #1; `CHECK_EQ(rs1,32'h8000_0000+i) `CHECK_EQ(rs2,32'h8000_0000+i)
    end
    RW=0; Data=32'hdeadbeef; tick; RA=0; RB=0; #1; `CHECK_EQ(rs1,32'd0) `CHECK_EQ(rs2,32'd0)
    RegWrite=0; RW=1; tick; RA=1; #1; `CHECK_EQ(rs1,32'h8000_0001)
    reset=1; #1; `CHECK_EQ(rs1,32'd0)
    reset=0; RegWrite=1; RW=9; Data=32'h12345678; RA=9; RB=1; #1;
    `CHECK_EQ(rs1,Data) `CHECK_EQ(rs2,32'd0)
    RB=9; #1; `CHECK_EQ(rs2,Data)
    RegWrite=0; #1; `CHECK_EQ(rs1,32'd0)
    RegWrite=1; tick; RegWrite=0; #1; `CHECK_EQ(rs1,Data)
    reset=1; RegWrite=1; #1; `CHECK_EQ(rs2,32'd0)
    $display("PASS registerfile_tb: %0d checks",checks); $finish;
end
endmodule
