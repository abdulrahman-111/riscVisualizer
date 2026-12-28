`timescale 1ns/1ps
module core_tb;
reg clk=0, reset=1;
CPU dut(.clk(clk),.reset(reset));
integer cycles=0, retired=0, stalls=0, redirects=0;
initial begin
    #1;
    // Sum 256..1. The dependent ADD follows an LW every iteration.
    dut.imem_inst.ROM[0]=32'h10000093; // addi x1,x0,256
    dut.imem_inst.ROM[1]=32'h00000113; // addi x2,x0,0
    dut.imem_inst.ROM[2]=32'h00102023; // sw x1,0(x0)
    dut.imem_inst.ROM[3]=32'h00002183; // lw x3,0(x0)
    dut.imem_inst.ROM[4]=32'h00310133; // add x2,x2,x3
    dut.imem_inst.ROM[5]=32'hfff08093; // addi x1,x1,-1
    dut.imem_inst.ROM[6]=32'hfe0098e3; // bne x1,x0,-16
    dut.imem_inst.ROM[7]=32'h00100213; // addi x4,x0,1 (completion)
    dut.imem_inst.ROM[8]=32'h0000006f;
    #4;clk=1;#5;clk=0;reset=0;
    while (dut.rf.RegArray[4]!==1 && cycles<4000) begin
        #5;cycles=cycles+1;
`ifdef PIPELINE
        retired=retired+dut.validW;
        stalls=stalls+!dut.pcWrite;
        redirects=redirects+dut.redirectE;
`else
        retired=retired+1;
`endif
        clk=1;#5;clk=0;
    end
    if (dut.rf.RegArray[2]!==32896 || retired!==1283 || cycles>=4000)
        $fatal(1,"Unexpected sum or retirement count");
    $display("PASS cycles=%0d retired=%0d stalls=%0d redirects=%0d",cycles,retired,stalls,redirects);
    $finish;
end
endmodule
