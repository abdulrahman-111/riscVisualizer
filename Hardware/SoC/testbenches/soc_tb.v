`timescale 1ns/1ps
module soc_tb;
`include "checks.vh"
reg clk=0,reset=0,tx_ready=0,rx_valid=0;
wire [7:0] tx_data;
wire tx_valid,rx_ready;
wire [31:0] gpio_out;
C7SoC dut(.clk(clk),.reset(reset),.gpio_in(32'h1234),.gpio_out(gpio_out),
    .rx_data(8'hc7),.rx_valid(rx_valid),.rx_ready(rx_ready),
    .tx_ready(tx_ready),.tx_data(tx_data),.tx_valid(tx_valid));

integer k,n,stores,traps;
localparam BASE=32'h80000000;
task tick; begin #50; clk=1; #1; clk=0; #49; end endtask
task fresh;
    begin
        reset=1; tick; k=0; stores=0; traps=0;
        for(n=0;n<128;n=n+1) dut.memory[n]=32'h00000013;
    end
endtask
task emit(input [31:0] insn);
    begin dut.memory[k]=insn; k=k+1; end
endtask
task csr(input [11:0] num,input [2:0] op,input [4:0] src,dst);
    begin emit({num,src,op,dst,7'h73}); end
endtask
task addi(input [4:0] dst,src,input [11:0] v);
    begin emit({v,src,3'd0,dst,7'h13}); end
endtask
task sw(input [4:0] src,base,input [11:0] off);
    begin emit({off[11:5],src,base,3'd2,off[4:0],7'h23}); end
endtask
task vector;
    begin
        emit(32'h800000b7); addi(1,1,256); csr(12'h305,1,1,0);
    end
endtask
task run(input integer cycles);
    begin reset=0; repeat(cycles) tick; end
endtask
always @(posedge clk) if (!reset) begin
    if (dut.wr && dut.gpio) stores=stores+1;
    if (dut.core.trapE) traps=traps+1;
end

// Both younger and faulting stores must be suppressed.
task exception(input [31:0] bad,expected,detail);
    begin
        fresh; vector; emit(32'h10010137); // x2 = GPIO
        addi(3,0,7); sw(3,2,0); emit(bad); sw(0,2,0);
        k=64; emit(32'h0000006f);
        run(20);
        `CHECK_EQ(dut.core.priv.mcause,expected)
        `CHECK_EQ(dut.core.priv.mepc,BASE+24)
        `CHECK_EQ(dut.core.priv.mtval,detail)
        `CHECK_EQ(stores,1) `CHECK_EQ(gpio_out,32'd7) `CHECK_EQ(traps,1)
        `CHECK_EQ(dut.memory[0],32'h800000b7)
    end
endtask

initial begin
    #1; reset=1; tick; run(15);
    `CHECK_EQ(tx_valid,1'b1) `CHECK_EQ(tx_data,8'h43)
    `CHECK_EQ(gpio_out,32'd7)
    tx_ready=1; tick; `CHECK_EQ(tx_valid,1'b0)

    rx_valid=1; tick; rx_valid=0; tx_ready=0; run(32);
    `CHECK_EQ(tx_valid,1'b1) `CHECK_EQ(tx_data,8'hc7)
    tx_ready=1; tick;

    // Polling UART and GPIO. Read LSR before and after consuming a byte.
    fresh; emit(32'h100000b7);
    emit(32'h0050c103); emit(32'h0000c183); emit(32'h0050c203);
    emit(32'h00308023); // echo
    emit(32'h100102b7); emit(32'h0042a303); sw(6,5,0);
    emit(32'h0000006f);
    tx_ready=0; rx_valid=1; run(1); rx_valid=0; run(20);
    `CHECK_EQ(dut.core.rf.RegArray[2],32'h61)
    `CHECK_EQ(dut.core.rf.RegArray[3],32'hc7)
    `CHECK_EQ(dut.core.rf.RegArray[4],32'h60)
    `CHECK_EQ(tx_valid,1'b1) `CHECK_EQ(tx_data,8'hc7)
    `CHECK_EQ(gpio_out,32'h1234) `CHECK_EQ(traps,0)

    // Load into CSR, then consume the old value by forwarding.
    fresh; emit(32'h800000b7); dut.memory[128]=32'h30;
    emit(32'h2000a103); // lw x2,512(x1)
    csr(12'h340,1,2,3); csr(12'h340,6,3,4); addi(5,4,1);
    csr(12'h340,7,1,6); csr(12'h340,2,5,7); csr(12'h340,3,5,8);
    csr(12'h340,5,7,9); csr(12'h340,2,0,10); emit(32'h0000006f);
    run(24);
    `CHECK_EQ(dut.core.rf.RegArray[3],32'd0)
    `CHECK_EQ(dut.core.rf.RegArray[4],32'h30)
    `CHECK_EQ(dut.core.rf.RegArray[5],32'h31)
    `CHECK_EQ(dut.core.rf.RegArray[6],32'h33)
    `CHECK_EQ(dut.core.rf.RegArray[7],32'h32)
    `CHECK_EQ(dut.core.rf.RegArray[8],32'h33)
    `CHECK_EQ(dut.core.rf.RegArray[9],32'h02)
    `CHECK_EQ(dut.core.rf.RegArray[10],32'h07)
    `CHECK_EQ(traps,0)

    exception(32'hffffffff,2,32'hffffffff);
    exception(32'h00100073,3,BASE+24);
    exception(32'h00000073,11,0);
    exception(32'h00002023,7,0); // sw to unmapped address 0
    exception(32'h00002203,5,0);
    exception(32'h0030a0a3,6,BASE+257);
    exception(32'h0010a203,4,BASE+257);
    exception(32'h0020026f,0,BASE+26);
    `CHECK_EQ(dut.core.rf.RegArray[4],32'd0) // no misaligned JAL link
    exception(32'hf1401073,2,32'hf1401073); // read-only mhartid

    // The first word above executable RAM must trap, even though the
    // low memory index aliases word zero. Younger effects are suppressed.
    fresh; vector;
    emit(32'h80020137); // lui x2,0x80020
    emit(32'h00010267); // jalr x4,0(x2)
    addi(5,0,99);
    k=64; emit(32'h0000006f);
    run(24);
    `CHECK_EQ(traps,1)
    `CHECK_EQ(dut.core.priv.mcause,32'd1)
    `CHECK_EQ(dut.core.priv.mepc,32'h80020000)
    `CHECK_EQ(dut.core.priv.mtval,32'h80020000)
    `CHECK_EQ(dut.core.rf.RegArray[4],BASE+20)
    `CHECK_EQ(dut.core.rf.RegArray[5],32'd0)

    // A forced redirect must squash a younger illegal instruction.
    fresh; vector;
    emit(32'h0080006f); emit(32'hffffffff); addi(7,0,77);
    emit(32'h0000006f);
    run(20);
    `CHECK_EQ(traps,0)
    `CHECK_EQ(dut.core.rf.RegArray[7],32'd77)

    // RV32M opcodes, reserved load widths and unknown CSRs must fault.
    exception(32'h02208233,2,32'h02208233);
    exception(32'h00003203,2,32'h00003203);
    exception(32'h7ff02273,2,32'h7ff02273);

    // ECALL saves the faulting PC. Handler advances it by four before MRET.
    fresh; vector; emit(32'h00000073); addi(8,8,1); emit(32'h0000006f);
    k=64; csr(12'h341,2,0,6); addi(6,6,4); csr(12'h341,1,6,0);
    emit(32'h30200073); addi(8,8,99);
    run(30);
    `CHECK_EQ(traps,1) `CHECK_EQ(dut.core.rf.RegArray[8],32'd1)
    `CHECK_EQ(dut.core.priv.mepc,BASE+16)

    // First IRQ is pending at enable. It preempts a GPIO store.
    // The handler schedules one more tick, then disables the comparator.
    fresh; vector;
    emit(32'h02004137); // x2 = mtimecmp
    emit(32'h100101b7); // x3 = GPIO
    addi(4,0,128); csr(12'h304,1,4,0);
    sw(0,2,0); sw(0,2,4); csr(12'h300,6,8,0);
    sw(4,3,0); // PC + 40, must be replayed exactly once
    addi(9,9,1); emit(32'hffdff06f); // non-yielding loop
    k=64;
    csr(12'h342,2,0,5); csr(12'h341,2,0,6);
    addi(7,7,1); addi(10,0,1);
    emit(32'h00a39863); // bne x7,x10,+16
    addi(11,0,60); sw(11,2,0); emit(32'h30200073);
    addi(11,0,-1); sw(11,2,4); emit(32'h30200073);
    run(15);
    `CHECK_EQ(dut.core.priv.mepc,BASE+40)
    `CHECK_EQ(dut.core.priv.mie,1'b0) `CHECK_EQ(dut.core.priv.mpie,1'b1)
    `CHECK_EQ(stores,0)
    run(100);
    `CHECK_EQ(traps,2) `CHECK_EQ(stores,1)
    `CHECK_EQ(dut.core.rf.RegArray[5],32'h80000007)
    `CHECK_EQ(dut.core.rf.RegArray[7],32'd2)
    `CHECK_EQ(dut.core.rf.RegArray[9]>0,1'b1)
    `CHECK_EQ(gpio_out,32'd128) `CHECK_EQ(dut.timer_irq,1'b0)
    `CHECK_EQ(dut.core.priv.mie,1'b1)
    $display("PASS soc_tb: %0d checks",checks); $finish;
end
endmodule
