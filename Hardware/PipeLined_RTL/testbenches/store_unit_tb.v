`timescale 1ns/1ps
module store_unit_tb;
`include "checks.vh"
reg [31:0] old_W=32'h11223344,rs2=32'haabbccdd;
reg [1:0] sel;
reg [2:0] funct3;
wire [31:0] new_W;
StoreUnit dut(.*);
task check;
    input [2:0] f;
    input [1:0] s;
    input [31:0] expected;
    begin funct3=f; sel=s; #1; `CHECK_EQ(new_W,expected) end
endtask
initial begin
    check(0,0,32'h112233dd); check(0,1,32'h1122dd44);
    check(0,2,32'h11dd3344); check(0,3,32'hdd223344);
    check(1,0,32'h1122ccdd); check(1,2,32'hccdd3344); check(2,0,32'haabbccdd);
    $display("PASS store_unit_tb: %0d checks",checks); $finish;
end
endmodule
