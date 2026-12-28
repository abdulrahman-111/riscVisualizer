`timescale 1ns/1ps
module if_id_tb;
`include "checks.vh"
reg clk=0, reset=0;
reg enable=1;
reg flush=0;
reg validF;
reg [31:0] pcF;
reg [31:0] pc4F;
reg [31:0] instrF;
wire validD;
wire [31:0] pcD;
wire [31:0] pc4D;
wire [31:0] instrD;
if_id dut(.*);
wire [96:0] observed = {validD, pcD, pc4D, instrD};
reg [96:0] sample;
task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
initial begin
    reset=1; #1; `CHECK_EQ(observed,97'd0)
    reset=0;
    repeat (8) begin
        sample = {$random, $random, $random, $random};
        sample[96] = 1; // valid
        {validF, pcF, pc4F, instrF} = sample;
        tick; `CHECK_EQ(observed,sample)
    end
    validF=0; tick; `CHECK_EQ(observed,97'd0)
    validF=1; tick; `CHECK_EQ(observed,sample)
    enable=0; validF=0; pcF=32'hf00; tick; `CHECK_EQ(observed,sample)
    flush=1; tick; `CHECK_EQ(observed,97'd0)
    flush=0; enable=1; validF=1; tick; `CHECK_EQ(validD,1'b1)
    reset=1; #1; `CHECK_EQ(observed,97'd0)
    $display("PASS if_id_tb: %0d checks",checks); $finish;
end
endmodule
