`timescale 1ns/1ps
// Profile the ELF using symbols exported by minios.py. Sample EX before the edge.
module minios_tb;
reg clk=0, reset=1;
always #50 clk=~clk;
wire [7:0] tx_data;
wire tx_valid,rx_ready;
wire [31:0] gpio_out;
C7SoC #(.IMAGE("../Visualizer/programs/MiniOS.hex")) dut(
    .clk(clk),.reset(reset),.gpio_in(32'h55),.gpio_out(gpio_out),
    .rx_data(8'd0),.rx_valid(1'b0),.rx_ready(rx_ready),
    .tx_ready(1'b1),.tx_valid(tx_valid),.tx_data(tx_data));
reg [31:0] symbols[0:4];
integer cycles=0,retired=0,stalls=0,redirects=0,interrupts=0;
integer irqCycle,accepted,entry,dispatch,handler,scheduler,restore,resumed;
integer prevIRQ=0, tracking=0, lastIRQ=0;
reg [31:0] prompt=0, oldSP;
reg [63:0] recent=0;
reg pass=0;
integer trace;
initial begin
    $readmemh("testbenches/trace.hex",symbols);
    trace=$fopen("build/irq.csv","w");
    $fdisplay(trace,"irq,accepted,entry,dispatch,handler,scheduler,restore,mret,resume,changed");
    repeat (3) @(negedge clk);
    reset=0;
end
always @(posedge clk) if (!reset) begin
    cycles=cycles+1;
    if (cycles>3000000) $fatal(1,"MiniOS boot timeout");
    if (dut.core.validW) retired=retired+1;
    if (!dut.core.pcWrite) stalls=stalls+1;
    if (dut.core.redirectE) redirects=redirects+1;
    if (dut.timer_irq && !prevIRQ) begin
        irqCycle=cycles;
        if (lastIRQ && cycles-lastIRQ!=100000) $fatal(1,"Timer drift");
        lastIRQ=cycles;
    end
    prevIRQ=dut.timer_irq;
    if (dut.core.trapE && dut.core.priv.interrupt) begin
        interrupts=interrupts+1;
        tracking=1;
        accepted=cycles;
        entry=0;dispatch=0;handler=0;scheduler=0;restore=0;
    end
    if (tracking==2 && dut.core.validE) begin
        if (!(accepted<entry && entry<dispatch && dispatch<handler &&
              handler<scheduler && scheduler<restore && restore<resumed))
            $fatal(1,"Invalid symbol order");
        $fdisplay(trace,"%0d,%0d,%0d,%0d,%0d,%0d,%0d,%0d,%0d,%0d",
            irqCycle,accepted,entry,dispatch,handler,scheduler,restore,resumed,cycles,
            oldSP!=dut.core.rf.RegArray[2]);
        tracking=0;
    end
    if (tracking==1 && dut.core.validE) begin
        case (dut.core.pcE)
            symbols[0]: begin entry=cycles; oldSP=dut.core.rf.RegArray[2]; end
            symbols[1]: dispatch=cycles;
            symbols[2]: handler=cycles;
            symbols[3]: scheduler=cycles;
            symbols[4]: restore=cycles;
        endcase
        if (dut.core.retE) begin resumed=cycles; tracking=2; end
    end
    if (tx_valid) begin
        $write("%c",tx_data);
        prompt={prompt[23:0],tx_data};
        recent={recent[55:0],tx_data};
        if (recent=="PASS reg") pass=1;
        if (prompt=="C7> ") begin
            if (!pass || interrupts<5 || tracking!=0) $fatal(1,"Boot checks missing");
            $fclose(trace);
            $display("\nPASS minios_tb cycles=%0d retired=%0d stalls=%0d redirects=%0d irq=%0d",
                     cycles,retired,stalls,redirects,interrupts);
            $finish;
        end
    end
end
endmodule
