// One tick per clock. Drive the virtual board at 10 MHz.
module machine_timer(
    input wire clk, reset, wr,
    input wire [31:0] addr, data,
    output wire [31:0] value,
    output wire irq
    );

    reg [63:0] mtime, mtimecmp;

    wire compare_reg = {addr[15:3],3'b0} == 16'h4000;

    wire [63:0] selected = compare_reg ? mtimecmp : mtime;

    assign value = addr[2] ? selected[63:32] : selected[31:0];

    assign irq = mtime >= mtimecmp;

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            mtime <= 0;
            mtimecmp <= ~64'd0;
        end
        else begin

            if (wr && !compare_reg)
                mtime <= addr[2] ? {data,mtime[31:0]} : {mtime[63:32],data};

            else mtime <= mtime + 1'b1;

            if (wr && compare_reg)
                mtimecmp <= addr[2] ? {data,mtimecmp[31:0]} : {mtimecmp[63:32],data};

        end
    end
endmodule
