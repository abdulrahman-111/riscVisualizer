`timescale 1ns/1ps
module soc_pipeline_tb;
`include "checks.vh"
reg clk=0,reset=0;
integer n,k;
localparam BASE=32'h80000000;
C7SoC board(.clk(clk),.reset(reset),.gpio_in(32'd0),.tx_ready(1'b1),
            .rx_valid(1'b0),.rx_data(8'd0),.gpio_out(),.rx_ready(),.tx_data(),.tx_valid());
always @(posedge clk) if(!reset && board.core.trapE)
    $fatal(1,"Unexpected trap at %h",board.core.pcE);
// Encoders only build stimulus. Expected architectural results below are literals.
function [31:0] ri;
    input [6:0] f7;
    input [4:0] b,a;
    input [2:0] f3;
    input [4:0] d;
    begin ri={f7,b,a,f3,d,7'h33}; end
endfunction
function [31:0] ii;
    input [11:0] imm;
    input [4:0] a;
    input [2:0] f3;
    input [4:0] d;
    input [6:0] op;
    begin ii={imm,a,f3,d,op}; end
endfunction
function [31:0] si;
    input [11:0] imm;
    input [4:0] b,a;
    input [2:0] f3;
    begin si={imm[11:5],b,a,f3,imm[4:0],7'h23}; end
endfunction
function [31:0] bi;
    input [12:0] imm;
    input [4:0] b,a;
    input [2:0] f3;
    begin bi={imm[12],imm[10:5],b,a,f3,imm[4:1],imm[11],7'h63}; end
endfunction
function [31:0] ji;
    input [20:0] imm;
    input [4:0] d;
    begin ji={imm[20],imm[10:1],imm[11],imm[19:12],d,7'h6f}; end
endfunction
task tick; begin #5; clk=1; #1; clk=0; #4; end endtask
task fresh;
    begin
        reset=1; #1; tick;
        for(n=0;n<64;n=n+1) board.memory[n]=32'h00000013;
        // RAM is deliberately not reset: software must initialize data it reads.
    end
endtask
task emit;
    input [31:0] insn;
    begin board.memory[k]=insn; k=k+1; end
endtask
// Stop when the terminal JAL x0,0 reaches EX. Two further edges
// retire the last useful instruction and verify that fetch restarted.
task finish_program;
    integer cycles;
    reg [31:0] last_pc;
    begin
        last_pc = BASE+(k-1)*4;
        reset=0;
        cycles=0;
        while (!(board.core.validE === 1'b1 && board.core.pcE === last_pc) && cycles<100) begin
            tick;
            cycles=cycles+1;
        end
        `CHECK_EQ(board.core.validE,1'b1)
        `CHECK_EQ(board.core.pcE,last_pc)
        `CHECK_EQ(board.core.redirectE,1'b1)
        `CHECK_EQ(board.core.targetE,last_pc)
        tick;
        `CHECK_EQ(board.core.pcF,last_pc)
        `CHECK_EQ({board.core.validD,board.core.validE},2'b00)
        tick;
    end
endtask
task regcheck;
    input [4:0] r;
    input [31:0] expected;
    begin `CHECK_EQ(board.core.rf.RegArray[r],expected) end
endtask
initial begin
    #1;
    fresh; k=0;
    emit(ii(12'hfff,0,0,1,7'h13)); // -1
    emit(ii(5,0,0,2,7'h13));
    emit(ri(0,2,1,0,3)); emit(ri(7'h20,2,1,0,4));
    emit(ri(0,2,1,2,5)); emit(ri(0,2,1,3,6));
    emit(ri(0,2,1,4,7)); emit(ri(0,2,1,6,8)); emit(ri(0,2,1,7,9));
    emit(ri(0,2,2,1,10)); emit(ri(0,2,1,5,11)); emit(ri(7'h20,2,1,5,12));
    emit(ii(12'hffe,2,0,13,7'h13));
    emit(ii(0,1,2,14,7'h13)); emit(ii(12'hfff,2,3,15,7'h13));
    emit(ii(12'hfff,2,4,16,7'h13)); emit(ii(8,2,6,17,7'h13)); emit(ii(3,2,7,18,7'h13));
    emit(ii(31,2,1,19,7'h13)); emit(ii(31,1,5,20,7'h13)); emit(ii(12'h41f,1,5,21,7'h13));
    emit({20'h12345,5'd22,7'h37}); emit({20'h1,5'd23,7'h17}); // AUIPC at PC=88.
    emit(ii(99,0,0,0,7'h13)); emit(ii(7,0,0,24,7'h13));
    emit(ii(32,0,0,25,7'h13)); emit(ri(0,25,2,1,26));
    emit(ii(12'h400,2,0,27,7'h13)); // ADDI with the same upper bits as SUB.
    emit(ji(0,0)); finish_program;
    regcheck(0,0); regcheck(3,4); regcheck(4,32'hfffffffa); regcheck(5,1); regcheck(6,0);
    regcheck(7,32'hfffffffa); regcheck(8,32'hffffffff); regcheck(9,5); regcheck(10,160);
    regcheck(11,32'h07ffffff); regcheck(12,32'hffffffff); regcheck(13,3);
    regcheck(14,1); regcheck(15,1); regcheck(16,32'hfffffffa); regcheck(17,13); regcheck(18,1);
    regcheck(19,32'h80000000); regcheck(20,1); regcheck(21,32'hffffffff);
    regcheck(22,32'h12345000); regcheck(23,BASE+32'h1058); regcheck(24,7); regcheck(26,5); regcheck(27,1029);

    // All six branch predicates, both taken and untaken, plus a backward loop.
    fresh; k=0; emit(ii(12'hfff,0,0,1,7'h13)); emit(ii(1,0,0,2,7'h13));
    emit(bi(8,1,1,0)); emit(ii(99,0,0,3,7'h13));
    emit(bi(8,2,1,1)); emit(ii(99,0,0,3,7'h13));
    emit(bi(8,2,1,4)); emit(ii(99,0,0,3,7'h13));
    emit(bi(8,1,2,5)); emit(ii(99,0,0,3,7'h13));
    emit(bi(8,1,2,6)); emit(ii(99,0,0,3,7'h13));
    emit(bi(8,2,1,7)); emit(ii(99,0,0,3,7'h13));
    emit(bi(8,2,1,0)); emit(ii(1,3,0,3,7'h13));
    emit(bi(8,1,1,1)); emit(ii(1,3,0,3,7'h13));
    emit(bi(8,1,2,4)); emit(ii(1,3,0,3,7'h13));
    emit(bi(8,2,1,5)); emit(ii(1,3,0,3,7'h13));
    emit(bi(8,2,1,6)); emit(ii(1,3,0,3,7'h13));
    emit(bi(8,1,2,7)); emit(ii(1,3,0,3,7'h13));
    emit(ii(3,0,0,4,7'h13)); emit(ii(12'hfff,4,0,4,7'h13));
    emit(bi(13'h1ffc,0,4,1)); emit(ji(0,0)); finish_program;
    regcheck(3,6); regcheck(4,0);

    // JAL link and JALR's low-bit mask; wrong-path stores must never execute.
    fresh; k=0;
    board.memory[1024+0]=32'hcafebabe;
    emit(ji(8,1)); emit(si(0,1,0,2));
    emit(ii(17,1,0,2,7'h13)); emit(ii(0,2,0,3,7'h67));
    emit(ii(99,0,0,5,7'h13)); emit(ii(7,0,0,4,7'h13)); emit(ji(0,0));
    finish_program; regcheck(1,BASE+4); regcheck(3,BASE+16); regcheck(4,7); regcheck(5,0);
    `CHECK_EQ(board.memory[1024+0],32'hcafebabe)

    // End-to-end byte/halfword writes preserve neighbouring lanes.
    fresh; k=0;
    emit({20'h80001,5'd1,7'h37}); emit(ii(16,1,0,1,7'h13)); emit({20'h80ff8,5'd2,7'h37});
    emit(ii(12'hf01,2,0,2,7'h13)); // 0x80ff7f01
    emit(si(0,2,1,2)); emit(ii(0,1,2,3,7'h03));
    emit(ii(2,1,0,4,7'h03)); emit(ii(3,1,4,5,7'h03));
    emit(ii(2,1,1,6,7'h03)); emit(ii(2,1,5,7,7'h03));
    emit(ii(12'hfaa,0,0,8,7'h13)); emit(si(1,8,1,0));
    emit(ii(0,1,2,9,7'h03)); emit(si(2,8,1,1)); emit(ii(0,1,2,10,7'h03));
    emit(ii(12'hffc,1,2,11,7'h03)); // Negative load offset, initialized below.
    emit(ji(0,0)); board.memory[1024+3]=32'h13579bdf;
    finish_program; regcheck(3,32'h80ff7f01); regcheck(4,32'hffffffff); regcheck(5,32'h80);
    regcheck(6,32'hffff80ff); regcheck(7,32'h80ff); regcheck(9,32'h80ffaa01);
    regcheck(10,32'hffaaaa01); regcheck(11,32'h13579bdf);

    // A newer MEM result must beat an older WB write to the same rd.
    fresh; k=0;
    emit(ii(1,0,0,1,7'h13)); emit(ii(2,1,0,1,7'h13));
    emit(ri(0,1,1,0,2)); // x2 = 3 + 3
    emit({20'h80001,5'd6,7'h37});
    emit(si(0,2,6,2));   // Store the forwarded ADD result.
    emit(ii(0,6,2,3,7'h03)); emit(si(4,3,6,2)); // load -> store data
    emit(ii(4,6,2,4,7'h03)); emit(ri(0,4,3,0,5)); // load -> ADD
    emit(ji(0,0)); finish_program;
    regcheck(1,3); regcheck(2,6); regcheck(3,6); regcheck(4,6); regcheck(5,12);
    `CHECK_EQ(board.memory[1024+1],32'd6)

    // Reset must suppress writes even when a store is sitting at the reset PC.
    fresh; board.memory[1024+0]=32'h12345678;
    board.memory[0]={20'h80001,5'd6,7'h37}; board.memory[1]=si(0,0,6,2); repeat(3) tick;
    `CHECK_EQ(board.memory[1024+0],32'h12345678)

    // Assert reset with a store poised to commit on the next edge.
    reset=0; repeat(4) tick;
    `CHECK_EQ(board.wr,1'b1)
    reset=1; #1;
    `CHECK_EQ({board.core.validD,board.core.validE,board.core.validM,board.core.validW},4'b0000)
    `CHECK_EQ(board.wr,1'b0)
    `CHECK_EQ(board.core.rf.RegWrite,1'b0)
    tick; `CHECK_EQ(board.memory[1024+0],32'h12345678)
    fresh; k=0; emit(ji(0,0)); finish_program;
    $display("PASS soc_pipeline_tb: %0d checks",checks); $finish;
end
endmodule

