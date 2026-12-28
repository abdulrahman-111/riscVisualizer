`timescale 1ns/1ps
module comparison_tb;
    reg clk=0, reset=1;
    CPU dut(.clk(clk), .reset(reset));
    integer i, dest, last, cycles=0, retired=0, stalls=0, taken=0;
    integer expected_retired, expected_taken, expected_stalls, expected_cycles;
    reg [31:0] expected [1:31];
    // The runner assigns 0 independent, 1 chain, 2 countdown, 3 sum, 4 scheduled.
    integer workload;


    initial begin
        #1; // Let the core load its default ROM before replacing it.
        if (!$value$plusargs("case=%d",workload)) $fatal(1,"Missing +case");
        for (i=0;i<64;i=i+1) dut.imem_inst.ROM[i]=32'h00000013;
        for (i=1;i<32;i=i+1) expected[i]=0;
        for (i=0;i<1024;i=i+1) dut.lsu_inst.dmem.RAM[i]=0;
        expected_taken=0;
        case (workload)
            0, 1: begin
                for (i=0;i<60;i=i+1) begin
                    dest=(workload==1) ? 5 : 5+i%20;
                    // ADDI rd, rs1, i+1. Only the chain consumes its predecessor.
                    dut.imem_inst.ROM[i]=((i+1)<<20) | ((workload==1 ? 5 : 0)<<15) | (dest<<7) | 19;
                    expected[dest]=(workload==1 ? expected[dest] : 0)+i+1;
                end
                last=60;
                expected_retired=61;
            end
            2: begin
                dut.imem_inst.ROM[0]=32'h10000093; // x1 = 256
                dut.imem_inst.ROM[1]=32'hfff08093; // --x1
                dut.imem_inst.ROM[2]=32'hfe009ee3; // bne x1,x0,-4
                last=3;
                expected_retired=514;
                expected_taken=255;
            end
            3, 4: begin
                dut.imem_inst.ROM[0]=32'h10000093;
                dut.imem_inst.ROM[1]=32'h00000113;
                dut.imem_inst.ROM[2]=32'h00102023; // sw x1,0(x0)
                dut.imem_inst.ROM[3]=32'h00002183; // lw x3,0(x0)
                dut.imem_inst.ROM[workload==3 ? 4 : 5]=32'h00310133; // add x2,x2,x3
                dut.imem_inst.ROM[workload==3 ? 5 : 4]=32'hfff08093; // --x1
                dut.imem_inst.ROM[6]=32'hfe0098e3; // bne x1,x0,-16
                last=7;
                expected_retired=1283;
                expected_taken=255;
                expected[2]=32896;
                expected[3]=1;
            end
            default: $fatal(1,"Unknown workload");
        endcase
        dut.imem_inst.ROM[last]=32'h00100213; // x4 = 1 marks completion
        expected[4]=1;
        expected_stalls=0;
        expected_cycles=expected_retired;
`ifdef PIPELINE
        expected_stalls=(workload==3) ? 256 : 0;
        expected_cycles=expected_retired+4+expected_stalls+2*expected_taken;
`endif
        #4; clk=1; #5; clk=0; reset=0;
        while (dut.rf.RegArray[4]!==1 && cycles<4000) begin
            #5; cycles=cycles+1;
`ifdef PIPELINE
            retired=retired+dut.validW;
            stalls=stalls+!dut.pcWrite;
            taken=taken+dut.redirectE;
`else
            retired=retired+1;
            taken=taken+dut.redirect;
`endif
            clk=1; #5; clk=0;
        end
        for (i=1;i<32;i=i+1)
            if (dut.rf.RegArray[i]!==expected[i]) $fatal(1,"%d x%0d mismatch",workload,i);
        for (i=0;i<1024;i=i+1)
            if (dut.lsu_inst.dmem.RAM[i]!==((i==0 && last==7) ? 1 : 0))
                $fatal(1,"%d RAM[%0d] mismatch",workload,i);
        $display("cycles=%0d retired=%0d stalls=%0d taken=%0d",cycles,retired,stalls,taken);
        if (cycles!==expected_cycles || retired!==expected_retired ||
            stalls!==expected_stalls || taken!==expected_taken) $fatal(1,"Counter mismatch");
        $display("PASS");
        $finish;
    end
endmodule
